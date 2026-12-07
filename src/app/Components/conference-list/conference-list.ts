import { Component, computed, inject, input, signal } from '@angular/core';
import { DatePipe, NgClass, UpperCasePipe } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { RouterLink, RouterOutlet } from '@angular/router';
import { Conference } from '../../Models/conference';
import { ConferenceDetails } from '../conference-details/conference-details';
import { ConferenceService } from '../../services/conference.service';
import { BookingService } from '../../services/booking.service';

@Component({
  selector: 'app-conference-list',
  standalone: true,
  imports: [DatePipe, UpperCasePipe, NgClass, FormsModule, ConferenceDetails, RouterOutlet, RouterLink],
  templateUrl: './conference-list.html',
  styleUrl: './conference-list.css'
})
export class ConferenceList {
  private readonly conferenceService = inject(ConferenceService);
  private readonly bookingService = inject(BookingService);

  readonly conferencesList = this.conferenceService.conferences;
  readonly upcomingConferences = this.conferenceService.upcomingConferences;

  readonly addedId = input<string | undefined>(undefined, { alias: 'added' });
  readonly addedConference = computed(() => this.conferenceService.getById(Number(this.addedId())));
  readonly searchTerm = signal('');
  readonly selectedId = signal<number | null>(null);
  readonly filteredConferences = computed(() =>
    this.conferenceService.searchByTitle(this.searchTerm())
  );
  readonly selectedConference = computed(() =>
    this.conferenceService.getById(this.selectedId())
  );

  remainingPlaces(conference: Conference): number {
    return Math.max(0, conference.maxParticipants - conference.nbParticipants);
  }

  selectConference(conference: Conference): void {
    this.selectedId.set(conference.id);
  }

  register(conference: Conference): void {
    this.bookingService.book(conference.id);
  }
}
