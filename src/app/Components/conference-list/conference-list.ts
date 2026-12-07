import { Component, computed, signal } from '@angular/core';
import { DatePipe, NgClass, UpperCasePipe } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Conference } from '../../Models/conference';
import { ConferenceDetails } from '../conference-details/conference-details';

@Component({
  selector: 'app-conference-list',
  standalone: true,
  imports: [DatePipe, UpperCasePipe, NgClass, FormsModule, ConferenceDetails],
  templateUrl: './conference-list.html',
  styleUrl: './conference-list.css'
})
export class ConferenceList {
  readonly conferencesList = signal<Conference[]>([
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
  readonly searchTerm = signal('');
  readonly selectedId = signal<number | null>(null);

  readonly upcomingConferences = computed(() => {
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    return this.conferencesList().filter(conference => conference.date >= today);
  });

  readonly filteredConferences = computed(() => {
    const term = this.searchTerm().trim().toLocaleLowerCase('fr');
    return this.upcomingConferences().filter(conference =>
      conference.title.toLocaleLowerCase('fr').includes(term)
    );
  });

  readonly selectedConference = computed(() =>
    this.conferencesList().find(conference => conference.id === this.selectedId()) ?? null
  );

  remainingPlaces(conference: Conference): number {
    return Math.max(0, conference.maxParticipants - conference.nbParticipants);
  }

  selectConference(conference: Conference): void {
    this.selectedId.set(conference.id);
  }

  register(conference: Conference): void {
    this.conferencesList.update(list => list.map(item =>
      item.id === conference.id && item.nbParticipants < item.maxParticipants
        ? { ...item, nbParticipants: item.nbParticipants + 1 }
        : item
    ));
  }
}
