import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Facility } from './model/facility.model';
import { PersonEquipment, Equipment } from './model/personEquipment.model';
import { UserLocation } from './model/userLocation.model';
import { TourExecution, Position } from './model/tour-execution.model';
import { environment } from 'src/env/environment';
import { Observable } from 'rxjs';
import { PagedResults } from 'src/app/shared/model/paged-results.model';
import { Tour } from '../tour-authoring/model/tour.model';

@Injectable({
  providedIn: 'root'
})
export class TourExecutionService {

  constructor(private http: HttpClient) { }

  getFacilities(): Observable<PagedResults<Facility>> {
    return this.http.get<PagedResults<Facility>>(environment.apiHost + 'tourist/facility?page=0&pageSize=1000');
  }

  getAvailableEquipment(): Observable<PagedResults<Equipment>> {
    return this.http.get<PagedResults<Equipment>>(environment.apiHost + 'tourist/person-equipment/available-equipment?page=0&pageSize=10');
  }

  GetPersonEquipment(personId: number): Observable<PagedResults<PersonEquipment>> {
    return this.http.get<PagedResults<PersonEquipment>>(environment.apiHost + 'tourist/person-equipment/person/' + personId + '?page=0&pageSize=10');
  }

  AddEquipmentToPerson(personEquipment: PersonEquipment): Observable<PersonEquipment> {
    return this.http.post<PersonEquipment>(environment.apiHost + 'tourist/person-equipment', personEquipment);
  }

  RemoveEquipmentFromPerson(id: number): Observable<PersonEquipment> {
    return this.http.delete<PersonEquipment>(environment.apiHost + 'tourist/person-equipment/' + id);
  }



  addLocation(location: UserLocation): Observable<UserLocation> {
    return this.http.post<UserLocation>(environment.apiHost + 'tourist/location', location);
  }

  getLocation(): Observable<UserLocation> {
    return this.http.get<UserLocation>(environment.apiHost + 'tourist/location');
  }

  // Tour Execution methods
  startTour(tourId: number, latitude: number, longitude: number): Observable<TourExecution> {
    return this.http.post<TourExecution>(environment.apiHost + 'tourist/tour-execution/start', {
      tourId: tourId,
      initialLatitude: latitude,
      initialLongitude: longitude
    });
  }

  getActiveTourExecution(): Observable<TourExecution> {
    return this.http.get<TourExecution>(environment.apiHost + 'tourist/tour-execution/active');
  }

  completeTour(executionId: number): Observable<TourExecution> {
    return this.http.put<TourExecution>(
      environment.apiHost + 'tourist/tour-execution/' + executionId + '/complete',
      {}
    );
  }

  abandonTour(executionId: number): Observable<TourExecution> {
    return this.http.put<TourExecution>(
      environment.apiHost + 'tourist/tour-execution/' + executionId + '/abandon',
      {}
    );
  }

  getTouristHistory(): Observable<TourExecution[]> {
    return this.http.get<TourExecution[]>(environment.apiHost + 'tourist/tour-execution/history');
  }

  canLeaveReview(tourId: number): Observable<{ canReview: boolean }> {
    return this.http.get<{ canReview: boolean }>(
      environment.apiHost + 'tourist/tour-execution/can-review/' + tourId
    );
  }

  // Get available tours for tourists (published and archived)
  getAvailableTours(): Observable<PagedResults<Tour>> {
    // TODO: Backend needs to implement endpoint: tourist/tours/available
    return this.http.get<PagedResults<Tour>>(
      environment.apiHost + 'tourist/tours?page=0&pageSize=100'
    );
  }
}
