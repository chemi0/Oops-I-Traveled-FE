import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { Rating } from '../models/rating.model';
import { environment } from 'src/env/environment';

@Injectable({
  providedIn: 'root'
})
export class RatingService {

  private readonly apiUrl = 'tourist/tour-ratings/';

  constructor(private http: HttpClient) {}

  getRating(id: number): Observable<Rating> {
    return this.http.get<Rating>(environment.apiHost + this.apiUrl + id);
  }

  // doesn't exist in backend yet
  getRatingsForTour(tourId: number): Observable<Rating[]> {
    throw new Error('Method not implemented.');
    return this.http.get<Rating[]>(environment.apiHost + this.apiUrl + `tour/${tourId}`);
  }
}
