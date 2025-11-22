import { Component, EventEmitter, Output, signal, inject } from '@angular/core';
import { ReactiveFormsModule, FormBuilder, Validators } from '@angular/forms';
import { GeocodingService } from '../../services/geocoding.service';

@Component({
  selector: 'app-address-form',
  standalone: true,
  imports: [ReactiveFormsModule],
  templateUrl: './address-form.component.html',
})
export class AddressFormComponent {
  @Output() coordsFound = new EventEmitter<{ lat: number; lng: number }>();

  private fb = inject(FormBuilder);
  private geo = inject(GeocodingService);

  loading = signal(false);
  error = signal<string | null>(null);

  form = this.fb.group({
    address: ['', Validators.required],
  });

  submit() {
    this.error.set(null);
    this.loading.set(true);

    const address = this.form.value.address!;
    this.geo.getCoordinates(address).subscribe({
      next: coords => {
        this.coordsFound.emit(coords);
        this.loading.set(false);
      },
      error: _ => {
        this.error.set('Address not found.');
        this.loading.set(false);
      }
    });
  }
}
