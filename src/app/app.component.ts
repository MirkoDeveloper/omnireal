import { Component, signal } from '@angular/core';
import { AddressFormComponent } from './ui/address-form/address-form.component';
import { WeatherChartComponent } from './ui/weather-chart/weather-chart.component';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [
    AddressFormComponent,
    WeatherChartComponent
  ],
  templateUrl: './app.component.html',
})
export class AppComponent {
  // signal che contiene le coordinate scelte
  coords = signal<{ lat: number; lng: number } | null>(null);

  // funzione chiamata dall'output del form
  setCoords(coords: { lat: number; lng: number }) {
    this.coords.set(coords);
  }
}
