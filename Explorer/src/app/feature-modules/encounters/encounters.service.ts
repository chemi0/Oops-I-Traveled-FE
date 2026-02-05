import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Encounter, ActiveEncounter, LocationDto, Requirement } from './model/encounter';
import { EncounterCreate } from './model/createEncounter';
import { Observable } from 'rxjs';
import { environment } from 'src/env/environment';
import { TouristStats } from './model/touristStats';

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

  approve(id: number): Observable<void> {
    return this.http.put<void>(environment.apiHost + 'Encounter/' + id + "/approve", {});
  }

  // Tourist activates an encounter
  activateEncounter(encounterId: number, location: LocationDto): Observable<ActiveEncounter> {
    return this.http.post<ActiveEncounter>(
      environment.apiHost + 'Encounter/' + encounterId + '/activate',
      location
    );
  }

  // Update tourist location (called every 10s)
  updateLocation(location: LocationDto): Observable<ActiveEncounter[]> {
    return this.http.post<ActiveEncounter[]>(
      environment.apiHost + 'Encounter/location-update',
      location
    );
  }

  // Get tourist's active encounters
  getMyActiveEncounters(): Observable<ActiveEncounter[]> {
    return this.http.get<ActiveEncounter[]>(environment.apiHost + 'Encounter/my-active');
  }

  // Get count of active tourists in range for specific encounter
  getActiveCount(encounterId: number): Observable<number> {
    return this.http.get<number>(environment.apiHost + 'Encounter/' + encounterId + '/active-count');
  }

  getRequirements(activeEncounterId: number): Observable<Requirement[]> {
    return this.http.get<Requirement[]>(environment.apiHost + 'Encounter/' + activeEncounterId + '/requirements');
  }

  completeRequirement(activeEncounterId: number, requirementId: number): Observable<void> {
    return this.http.put<void>(environment.apiHost + 'Encounter/' + activeEncounterId + '/requirements/' + requirementId + '/complete', {});
  }

  // Get tourist stats
  getTouristStats(): Observable<TouristStats> {
    return this.http.get<TouristStats>(environment.apiHost + 'Encounter/stats/my');
  }

  // Get encounter for specific keypoint
  getKeypointEncounter(keypointId: number): Observable<Encounter> {
    return this.http.get<Encounter>(environment.apiHost + 'Encounter/keypoint/' + keypointId);
  }

  // Check if keypoint has a challenge
  hasKeypointEncounter(keypointId: number): Observable<boolean> {
    return this.http.get<boolean>(environment.apiHost + 'Encounter/keypoint/' + keypointId + '/exists');
  }

  // Complete treasure for an encounter
  completeTreasure(encounterId: number): Observable<void> {
    return this.http.post<void>(environment.apiHost + 'Encounter/' + encounterId + '/complete-treasure', {});
  }

  getHint(activeId: number): Observable<ActiveEncounter> {
    return this.http.get<ActiveEncounter>(environment.apiHost + 'Encounter/' + activeId + '/hint');
  }
}
