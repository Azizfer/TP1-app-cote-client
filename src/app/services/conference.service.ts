import { Injectable, computed, signal } from '@angular/core';
import { Conference, NewConference } from '../Models/conference';
import { isUpcomingDate, validCapacity, validText } from '../Models/conference-validation';

@Injectable({ providedIn: 'root' })
export class ConferenceService {
  private readonly conferencesList = signal<Conference[]>([
    {
      id: 1,
      title: 'Angular 21 Conference',
      description: 'Les nouveautés d’Angular 21 : signals, zoneless et contrôle de flux natif.',
      date: new Date(2027, 10, 15),
      place: 'Tunis',
      maxParticipants: 100,
      nbParticipants: 75
    },
    {
      id: 2,
      title: 'Signals Workshop',
      description: 'Atelier pratique sur la gestion d’état réactive avec les signals.',
      date: new Date(2027, 10, 30),
      place: 'Ariana',
      maxParticipants: 30,
      nbParticipants: 24
    },
    {
      id: 3,
      title: 'Web Conference',
      description: 'Panorama des technologies web modernes.',
      date: new Date(2027, 10, 20),
      place: 'Sousse',
      maxParticipants: 50,
      nbParticipants: 50
    },
    {
      id: 4,
      title: 'TypeScript Day',
      description: 'Édition 2025, déjà terminée.',
      date: new Date(2025, 4, 10),
      place: 'Monastir',
      maxParticipants: 80,
      nbParticipants: 80
    }
  ]);
  readonly conferences = this.conferencesList.asReadonly();
  readonly upcomingConferences = computed(() =>
    this.conferences().filter(conference => this.isUpcoming(conference))
  );


  addConference(draft: NewConference): Conference | null {
    if (!validText(draft.title, 3, 100) || !validText(draft.description, 10, 1000)
        || !validText(draft.place, 2, 100) || !validCapacity(draft.maxParticipants)
        || !isUpcomingDate(draft.date)) {
      return null;
    }
    const id = this.conferences().reduce((max, item) => Math.max(max, item.id), 0) + 1;
    if (!Number.isSafeInteger(id)) return null;
    const conference: Conference = {
      id,
      title: draft.title.trim(),
      description: draft.description.trim(),
      date: new Date(draft.date.getTime()),
      place: draft.place.trim(),
      maxParticipants: draft.maxParticipants,
      nbParticipants: 0
    };
    this.conferencesList.update(list => [...list, conference]);
    return conference;
  }

  searchByTitle(term: string): Conference[] {
    const text = term.trim().toLocaleLowerCase('fr');
    return this.upcomingConferences().filter(conference =>
      conference.title.toLocaleLowerCase('fr').includes(text)
    );
  }

  getById(id: number | null): Conference | null {
    return this.conferences().find(conference => conference.id === id) ?? null;
  }

  // Le service relit la valeur actuelle : même un ancien objet ne peut dépasser la capacité.
  addParticipant(id: number): boolean {
    const conference = this.getById(id);
    if (!conference || !this.isUpcoming(conference) || conference.nbParticipants >= conference.maxParticipants) {
      return false;
    }
    this.conferencesList.update(list => list.map(item =>
      item.id === id ? { ...item, nbParticipants: item.nbParticipants + 1 } : item
    ));
    return true;
  }

  private isUpcoming(conference: Conference): boolean {
    return isUpcomingDate(conference.date);
  }
}
