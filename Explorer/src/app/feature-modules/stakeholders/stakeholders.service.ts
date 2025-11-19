import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Profile } from './model/profile.model';
import { environment } from 'src/env/environment';
import { Observable } from 'rxjs';

@Injectable({
  providedIn: 'root'
})
export class StakeholdersService {

  constructor(private http: HttpClient) { }

  getProfile(id: number): Observable<Profile> {
    return this.http.get<Profile>(environment.apiHost + 'users/profile/' + id);
  }

  updateProfile(profile: Profile): Observable<Profile> {
    return this.http.put<Profile>(environment.apiHost + 'users/profile/', profile);
  }
}
