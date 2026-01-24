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

  /** GET single rating by id */
  getRating(id: number): Observable<Rating> {
    throw new Error('Method not implemented.');
    return this.http.get<Rating>(
      environment.apiHost + this.apiUrl + id
    );
  }

  /** GET ratings for a specific tour (paged on backend) */
  getByTour(
    tourId: number,
    page: number,
    pageSize: number
  ): Observable<any> {
    return this.http.get<any>(
      environment.apiHost + this.apiUrl + `tour/${tourId}`,
      {
        params: {
          page: page.toString(),
          pageSize: pageSize.toString()
        }
      }
    );
  }

  /** CREATE rating */
  create(rating: Rating): Observable<Rating> {
    return this.http.post<Rating>(
      environment.apiHost + this.apiUrl,
      rating
    );
  }

  /** UPDATE rating */
  update(id: number, rating: Rating): Observable<Rating> {
    return this.http.put<Rating>(
      environment.apiHost + this.apiUrl + id,
      rating
    );
  }

  /** DELETE rating */
  delete(id: number): Observable<void> {
    return this.http.delete<void>(
      environment.apiHost + this.apiUrl + id
    );
  }

  /** THUMBS UP */
  thumbsUp(id: number): Observable<Rating> {
    return this.http.put<Rating>(
      environment.apiHost + this.apiUrl + `${id}/thumbs-up`,
      {}
    );
  }

  /** REMOVE THUMBS UP */
  removeThumbsUp(id: number): Observable<Rating> {
    return this.http.delete<Rating>(
      environment.apiHost + this.apiUrl + `${id}/thumbs-up`
    );
  }
}
