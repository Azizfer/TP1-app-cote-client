import { Component, computed, inject, input, signal } from '@angular/core';
import { Router, RouterLink } from '@angular/router';
import { Conference } from '../../Models/conference';
import { ConferenceService } from '../../services/conference.service';
import { BookingService } from '../../services/booking.service';

@Component({
  selector: 'app-inscription-conference',
  standalone: true,
  imports: [RouterLink],
  templateUrl: './inscription-conference.html'
})
export class InscriptionConference {
  // withComponentInputBinding transmet les paramètres :id et :title à ces inputs.
  readonly id = input<string>();
  readonly title = input<string>();
  private readonly router = inject(Router);
  private readonly conferenceService = inject(ConferenceService);
  private readonly bookingService = inject(BookingService);
  readonly error = signal('');
  readonly confirmed = signal(false);
  readonly conference = computed(() => {
    const id = Number(this.id());
    return Number.isSafeInteger(id) && id > 0 ? this.conferenceService.getById(id) : null;
  });
  readonly isUpcoming = computed(() =>
    this.conferenceService.upcomingConferences().some(conf => conf.id === this.conference()?.id)
  );

  remainingPlaces(conference: Conference): number {
    return Math.max(0, conference.maxParticipants - conference.nbParticipants);
  }

  async confirm(): Promise<void> {
    if (this.confirmed()) return;
    const conference = this.conference();
    if (!conference) {
      this.error.set('Cette conférence est introuvable.');
      return;
    }
    if (!this.bookingService.book(conference.id)) {
      this.error.set('Cette conférence est complète ou déjà passée.');
      return;
    }
    this.confirmed.set(true);
    await this.router.navigate(['/conferences']);
  }
}
