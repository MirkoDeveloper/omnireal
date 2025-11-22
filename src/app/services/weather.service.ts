import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';

export interface WeatherHourly {
  time: string[];
  temperature_2m: number[];
  relativehumidity_2m: number[];
  windspeed_10m: number[];
}

export interface WeatherResponse {
  latitude: number;
  longitude: number;
  hourly: WeatherHourly;
}

@Injectable({ providedIn: 'root' })
export class WeatherService {
  private http = inject(HttpClient);

  getHistoricalWeather(lat: number, lon: number): Observable<WeatherResponse> {
    const url =
      `https://archive-api.open-meteo.com/v1/archive` +
      `?latitude=${lat}&longitude=${lon}` +
      `&start_date=2024-01-01&end_date=2024-12-31` +
      `&hourly=temperature_2m,relativehumidity_2m,windspeed_10m`;

    return this.http.get<WeatherResponse>(url);
  }
}
