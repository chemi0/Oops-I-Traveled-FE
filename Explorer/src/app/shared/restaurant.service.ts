import { HttpClient, HttpParams } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { environment } from 'src/env/environment';
import { Restaurant } from './model/restaurant.model';

@Injectable({
  providedIn: 'root',
})
export class RestaurantService {
  constructor(private http: HttpClient) {}

  /**
   * Vraća najbolje restorane u radijusu radiusKm oko (lat, lng).
   */
  getBestNearby(
    lat: number,
    lng: number,
    radiusKm: number,
    maxResults: number = 10
  ): Observable<Restaurant[]> {
    const url = `${environment.apiHost}food/best`;

    const params = new HttpParams()
      .set('lat', lat.toString())
      .set('lng', lng.toString())
      .set('radiusKm', radiusKm.toString())
      .set('maxResults', maxResults.toString());

    return this.http.get<Restaurant[]>(url, { params });
  }
}
