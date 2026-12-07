import { Component, input, output } from '@angular/core';
import { DatePipe, NgClass } from '@angular/common';
import { RouterLink } from '@angular/router';
import { Conference } from '../../Models/conference';

@Component({
  selector: 'app-conference-details',
  standalone: true,
  imports: [DatePipe, NgClass, RouterLink],
  templateUrl: './conference-details.html',
  styleUrl: './conference-details.css'
})
export class ConferenceDetails {
  readonly conference = input<Conference | null>(null);
  readonly register = output<Conference>();

  remainingPlaces(conference: Conference): number {
    return Math.max(0, conference.maxParticipants - conference.nbParticipants);
  }

  onRegister(conference: Conference): void {
    if (this.remainingPlaces(conference) > 0) {
      this.register.emit(conference);
    }
  }
}
