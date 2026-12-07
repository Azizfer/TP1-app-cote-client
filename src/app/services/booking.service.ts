import { Injectable, computed, inject, signal } from '@angular/core';
import { ConferenceService } from './conference.service';

@Injectable({ providedIn: 'root' })
export class BookingService {
  private readonly conferenceService = inject(ConferenceService);
  private readonly bookedIds = signal<number[]>([]);
  readonly bookedCount = computed(() => this.bookedIds().length);

  isBooked(id: number): boolean {
    return this.bookedIds().includes(id);
  }

  // Chaque clic réserve une place ; le compteur dénombre les conférences distinctes.
  book(id: number): boolean {
    if (!this.conferenceService.addParticipant(id)) return false;
    if (!this.isBooked(id)) {
      this.bookedIds.update(ids => [...ids, id]);
    }
    return true;
  }
}
