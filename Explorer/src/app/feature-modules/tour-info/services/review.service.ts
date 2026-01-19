import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { Review } from '../models/review.model';

@Injectable({
  providedIn: 'root'
})
export class ReviewsService {

  private readonly apiUrl = '/api/reviews';

  constructor(private http: HttpClient) {}

  getReview(id: number): Observable<Review> {
    return this.http.get<Review>(`${this.apiUrl}/${id}`);
  }

  getReviewsForTour(tourId: number): Observable<Review[]> {
    return this.http.get<Review[]>(`${this.apiUrl}?tourId=${tourId}`);
  }
}
