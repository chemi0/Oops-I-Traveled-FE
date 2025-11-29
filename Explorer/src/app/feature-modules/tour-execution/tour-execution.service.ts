import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Problem } from './model/problem.model';
import { Facility } from './model/facility.model';
import { PersonEquipment, Equipment } from './model/personEquipment.model';
import { UserLocation } from './model/userLocation.model';
import { environment } from 'src/env/environment';
import { Observable } from 'rxjs';
import { PagedResults } from 'src/app/shared/model/paged-results.model';

@Injectable({
  providedIn: 'root'
})
export class TourExecutionService {

  constructor(private http: HttpClient) { }

  getProblems(): Observable<PagedResults<Problem>> {
    return this.http.get<PagedResults<Problem>>(environment.apiHost + 'tourist/problems/my-problems?page=0&pageSize=10')
  }

  getProblemsByCreator(creatorId: number): Observable<PagedResults<Problem>> {
    return this.http.get<PagedResults<Problem>>(environment.apiHost + 'tourist/problems/my-problems?page=0&pageSize=10')
  }

  deleteProblem(id: number): Observable<Problem> {
    return this.http.delete<Problem>(environment.apiHost + 'tourist/problems/' + id);
  }

  addProblem(problem: Problem): Observable<Problem> {
    return this.http.post<Problem>(environment.apiHost + 'tourist/problems', problem);
  }

  updateProblem(problem: Problem): Observable<Problem> {
    return this.http.put<Problem>(environment.apiHost + 'tourist/problems/' + problem.id, problem);
  }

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
}
