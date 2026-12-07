import { Component, inject, signal } from '@angular/core';
import { AbstractControl, FormControl, FormGroup, ReactiveFormsModule, ValidatorFn, Validators } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { ConferenceService } from '../../services/conference.service';
import { isUpcomingDate, parseLocalDate, validCapacity, validText } from '../../Models/conference-validation';

function textLength(min: number, max: number): ValidatorFn {
  return control => validText(control.value, min, max) ? null : { textLength: true };
}

const upcomingDate: ValidatorFn = control => {
  const date = parseLocalDate(control.value ?? '');
  return date && isUpcomingDate(date) ? null : { upcomingDate: true };
};

const positiveInteger: ValidatorFn = control => validCapacity(control.value) ? null : { positiveInteger: true };

@Component({
  selector: 'app-add-conference',
  standalone: true,
  imports: [ReactiveFormsModule, RouterLink],
  templateUrl: './add-conference.html',
  styleUrl: './add-conference.css'
})
export class AddConference {
  private readonly conferenceService = inject(ConferenceService);
  private readonly router = inject(Router);
  readonly submitted = signal(false);
  readonly saving = signal(false);
  readonly error = signal('');
  readonly form = new FormGroup({
    title: new FormControl('', { nonNullable: true, validators: [Validators.required, textLength(3, 100)] }),
    description: new FormControl('', { nonNullable: true, validators: [Validators.required, textLength(10, 1000)] }),
    date: new FormControl('', { nonNullable: true, validators: [Validators.required, upcomingDate] }),
    place: new FormControl('', { nonNullable: true, validators: [Validators.required, textLength(2, 100)] }),
    maxParticipants: new FormControl<number | null>(null, [Validators.required, positiveInteger])
  });

  get minDate(): string {
    const today = new Date();
    return [today.getFullYear(), String(today.getMonth() + 1).padStart(2, '0'), String(today.getDate()).padStart(2, '0')].join('-');
  }

  showError(control: AbstractControl): boolean {
    return control.invalid && (control.touched || control.dirty || this.submitted());
  }

  async add(): Promise<void> {
    if (this.saving()) return;
    this.submitted.set(true);
    this.error.set('');
    // Revalider la date au clic, même si le formulaire est resté ouvert pendant la nuit.
    this.form.controls.date.updateValueAndValidity();
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }
    const value = this.form.getRawValue();
    const date = parseLocalDate(value.date);
    if (!date || value.maxParticipants === null) return;
    this.saving.set(true);
    const conference = this.conferenceService.addConference({ ...value, date, maxParticipants: value.maxParticipants });
    if (!conference) {
      this.error.set('Les données sont invalides. Vérifiez les champs du formulaire.');
      this.saving.set(false);
      return;
    }
    await this.router.navigate(['/conferences'], { queryParams: { added: conference.id } });
  }
}
