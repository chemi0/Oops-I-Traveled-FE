import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Equipment } from './model/equipment.model';
import { Facility } from './model/facility.model';
import { User } from './model/user.model';
import { environment } from 'src/env/environment';
import { Observable } from 'rxjs';
import { PagedResults } from 'src/app/shared/model/paged-results.model';
import { Registration } from 'src/app/infrastructure/auth/model/registration.model';
import { AuthenticationResponse } from 'src/app/infrastructure/auth/model/authentication-response.model';

@Injectable({
  providedIn: 'root'
})
export class AdministrationService {

  constructor(private http: HttpClient) { }

  getEquipment(): Observable<PagedResults<Equipment>> {
    return this.http.get<PagedResults<Equipment>>(environment.apiHost + 'administration/equipment')
  }

  deleteEquipment(id: number): Observable<Equipment> {
    return this.http.delete<Equipment>(environment.apiHost + 'administration/equipment/' + id);
  }

  addEquipment(equipment: Equipment): Observable<Equipment> {
    return this.http.post<Equipment>(environment.apiHost + 'administration/equipment', equipment);
  }

  updateEquipment(equipment: Equipment): Observable<Equipment> {
    return this.http.put<Equipment>(environment.apiHost + 'administration/equipment/' + equipment.id, equipment);
  }

  getFacilities(): Observable<PagedResults<Facility>> {
    return this.http.get<PagedResults<Facility>>(environment.apiHost + 'administration/facility')
  }

  deleteFacility(id: number): Observable<Facility> {
    return this.http.delete<Facility>(environment.apiHost + 'administration/facility/' + id);
  }

  addFacility(facility: Facility): Observable<Facility> {
    return this.http.post<Facility>(environment.apiHost + 'administration/facility', facility);
  }

  updateFacility(facility: Facility): Observable<Facility> {
    return this.http.put<Facility>(environment.apiHost + 'administration/facility/' + facility.id, facility);
  }

  getUsers(): Observable<User[]> {
    return this.http.get<User[]>(environment.apiHost + 'administration/users');
  }

  blockUser(userId: number): Observable<void> {
    return this.http.put<void>(`${environment.apiHost}administration/users/${userId}/block`, {});
  }

  registerAdmin(account: Registration): Observable<AuthenticationResponse> {
    return this.http.post<AuthenticationResponse>(environment.apiHost + 'users/register-admin', account);
  }

  registerAuthor(account: Registration): Observable<AuthenticationResponse> {
    return this.http.post<AuthenticationResponse>(environment.apiHost + 'users/register-author', account);
  }
  
}
