import { Component, inject } from '@angular/core';
import { BookingService } from '../../services/booking.service';

@Component({
  selector: 'app-navbar',
  standalone: true,
  imports: [],
  templateUrl: './navbar.html',
  styleUrl: './navbar.css'
})
export class Navbar {
  private readonly bookingService = inject(BookingService);
  readonly bookedCount = this.bookingService.bookedCount;
  activeSection = 'accueil';
}
