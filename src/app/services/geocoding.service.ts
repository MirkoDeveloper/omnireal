import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { map, Observable } from 'rxjs';

export interface Coordinates {
  lat: number;
  lng: number;
}

@Injectable({ providedIn: 'root' })
export class GeocodingService {
  private http = inject(HttpClient);
  private apiKey = '37c733cbd367467a8e989a35feda0d7e';

  getCoordinates(address: string): Observable<Coordinates> {
    const url =
      `https://api.opencagedata.com/geocode/v1/json` +
      `?q=${encodeURIComponent(address)}&key=${this.apiKey}`;

    return this.http.get<any>(url).pipe(
      map(res => {
        const first = res?.results?.[0];
        if (!first) throw new Error('ADDRESS_NOT_FOUND');
        const { lat, lng } = first.geometry;
        return { lat, lng };
      })
    );
  }
}
