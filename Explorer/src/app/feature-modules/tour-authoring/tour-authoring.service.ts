import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Tour } from './model/tour.model';
import { environment } from 'src/env/environment';
import { Observable } from 'rxjs';
import { PagedResults } from 'src/app/shared/model/paged-results.model';
import { Keypoint } from './model/keypoint.model';

@Injectable({
  providedIn: 'root'
})
export class TourService {

  constructor(private http: HttpClient) { }

  getTours(): Observable<PagedResults<Tour>> {
    return this.http.get<PagedResults<Tour>>(environment.apiHost + 'author/tours/?page=0&pageSize=10')
  }

  getToursByCreator(): Observable<PagedResults<Tour>> {
    return this.http.get<PagedResults<Tour>>(environment.apiHost + 'author/tours/my/?page=0&pageSize=10')
  }

  deleteTour(id: number): Observable<Tour> {
    return this.http.delete<Tour>(environment.apiHost + 'author/tours/' + id);
  }

  addTour(Tour: Tour): Observable<Tour> {
    return this.http.post<Tour>(environment.apiHost + 'author/tours', Tour);
  }

  updateTour(Tour: Tour): Observable<Tour> {
    return this.http.put<Tour>(environment.apiHost + 'author/tours/' + Tour.id, Tour);
  }

  getTourById(id: number): Observable<Tour> {
    return this.http.get<Tour>(environment.apiHost + 'author/tours/' + id);
  }

  addKeypoint(tourId: number, keypoint: Keypoint): Observable<Keypoint> {
    return this.http.post<Keypoint>(environment.apiHost + 'author/tours/' + tourId + '/keypoints', keypoint);
  }

  updateKeypoint(tourId: number, keypoint: Keypoint): Observable<Keypoint> {
    return this.http.put<Keypoint>(environment.apiHost + 'author/tours/' + tourId + '/keypoints/' + keypoint.id, keypoint);
  }

  deleteKeypoint(tourId: number, keypointId: number): Observable<Keypoint>{
    return this.http.delete<Keypoint>(environment.apiHost + 'author/tours/' + tourId + '/keypoints/' + keypointId);
  }
}