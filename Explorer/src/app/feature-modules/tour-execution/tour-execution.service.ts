import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Facility } from './model/facility.model';
import { PersonEquipment, Equipment } from './model/personEquipment.model';
import { UserLocation } from './model/userLocation.model';
import { environment } from 'src/env/environment';
import { Observable } from 'rxjs';
import { PagedResults } from 'src/app/shared/model/paged-results.model';
import { Tour } from '../tour-authoring/model/tour.model';
import { Keypoint } from '../tour-authoring/model/keypoint.model';

@Injectable({
  providedIn: 'root'
})
export class TourExecutionService {

  constructor(private http: HttpClient) { }

  // Facility methods
  getFacilities(): Observable<Facility[]> {
    return this.http.get<Facility[]>(environment.apiHost + 'tourist/facility');
  }

  // Equipment methods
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

  getKeyPoints(tourId: number) {
    return this.http.get<Keypoint[]>(environment.apiHost +'tourist/tour-execution/tours/'+ tourId +'/keypoints');
  }

  // Tour Execution methods
  startTour(tourId: number, latitude: number, longitude: number): Observable<any> {
    return this.http.post<any>(environment.apiHost + 'tourist/tour-execution/start', {
      tourId: tourId,
      initialLatitude: latitude,
      initialLongitude: longitude
    });
  }

  getActiveTourExecution(): Observable<any> {
    return this.http.get<any>(environment.apiHost + 'tourist/tour-execution/active');
  }

  completeTour(executionId: number): Observable<any> {
    return this.http.put<any>(
      environment.apiHost + 'tourist/tour-execution/' + executionId + '/complete',
      {}
    );
  }

  abandonTour(executionId: number): Observable<any> {
    return this.http.put<any>(
      environment.apiHost + 'tourist/tour-execution/' + executionId + '/abandon',
      {}
    );
  }

  getTouristHistory(): Observable<any[]> {
    return this.http.get<any[]>(environment.apiHost + 'tourist/tour-execution/history');
  }

  // Admin: Get all tour executions
  getAllTourExecutions(): Observable<any[]> {
    return this.http.get<any[]>(environment.apiHost + 'administration/tour-execution/all');
  }

  canLeaveReview(tourId: number): Observable<{ canReview: boolean }> {
    return this.http.get<{ canReview: boolean }>(
      environment.apiHost + 'tourist/tour-execution/can-review/' + tourId
    );
  }


  // Get available tours for tourists (published and archived)
  getAvailableTours(): Observable<PagedResults<Tour>> {
    return this.http.get<PagedResults<Tour>>(
      environment.apiHost + 'tourist/tours?page=0&pageSize=100'
    );
  }

  getNextKeypointInfo(): Observable<Keypoint> {
    return this.http.get<Keypoint>(
      environment.apiHost + 'tourist/tour-execution/next-keypoint-info'
    );
  }

  checkTouristLocation(executionId: number, keypointId: number): Observable<boolean> {
    return this.http.post<boolean>(
      environment.apiHost + 'tourist/tour-execution/' + executionId + '/check-location',
      keypointId
    );
  }

  unlockKeypoint(keypointId: number, tourExecutionId: number): Observable<Keypoint> {
    return this.http.post<Keypoint>(
      environment.apiHost + 'tourist/tour-execution/unlock-keypoint/' + keypointId,
      tourExecutionId
    );
  }

  // Get tours with active sales
  getToursOnSale(): Observable<PagedResults<Tour>> {
    return this.http.get<PagedResults<Tour>>(
      environment.apiHost + 'tourist/tours/on-sale?page=0&pageSize=100'
    );
  }
}