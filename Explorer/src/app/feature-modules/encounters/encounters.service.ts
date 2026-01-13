import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Encounter } from './model/encounter';
import { EncounterCreate } from './model/createEncounter';
import { Observable } from 'rxjs';
import { environment } from 'src/env/environment';

@Injectable({
  providedIn: 'root'
})
export class EncountersService {

  constructor(private http: HttpClient) { } // injects HttpClient to make requests

  getAll(): Observable<Encounter[]> {
    return this.http.get<Encounter[]>(environment.apiHost + 'Encounter/all');
  }

  getActive(): Observable<Encounter[]> {
    return this.http.get<Encounter[]>(environment.apiHost + 'Encounter/active');
  }

  getById(id: number): Observable<Encounter> {
    return this.http.get<Encounter>(environment.apiHost + 'Encounter/' + id);
  }

  create(encounter: EncounterCreate): Observable<Encounter> {
    return this.http.post<Encounter>(environment.apiHost + 'Encounter', encounter);
  }

  update(id: number, encounter: EncounterCreate): Observable<Encounter> {
    return this.http.put<Encounter>(environment.apiHost + 'Encounter/' + id, encounter);
  }

  delete(id: number): Observable<void> {
    return this.http.delete<void>(environment.apiHost + 'Encounter/' + id);
  }

  publish(id: number): Observable<void> {
    return this.http.put<void>(environment.apiHost + 'Encounter/' + id + '/publish', {});
  }

  archive(id: number): Observable<void> {
    return this.http.put<void>(environment.apiHost + 'Encounter/' + id + '/archive', {});
  }

}

