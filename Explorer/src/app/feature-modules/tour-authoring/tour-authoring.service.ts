import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Tour } from './model/tour.model';
import { environment } from 'src/env/environment';
import { Observable } from 'rxjs';
import { PagedResults } from 'src/app/shared/model/paged-results.model';
import { TransportTime } from './model/transport-time.model';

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

  addTransportTime(tourId:number,transportTime: TransportTime): Observable<TransportTime> {
    return this.http.post<TransportTime>(environment.apiHost + 'author/tours/' + tourId + '/transport-times', transportTime);
  }

  updateTransportTime(tourId: number,transportTime: TransportTime): Observable<TransportTime> {
    return this.http.put<TransportTime>(environment.apiHost + 'author/tours/' + tourId + '/transport-times/' + transportTime.id, transportTime);
  }

  deleteTransportTime(tourId: number, transportTimeId: number): Observable<void> {
    return this.http.delete<void>(environment.apiHost + 'author/tours/' + tourId + '/transport-times/' + transportTimeId);
  }
}