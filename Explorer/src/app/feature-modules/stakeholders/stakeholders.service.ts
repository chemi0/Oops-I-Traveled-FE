import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { MeetUp } from './model/meetup.model';
import { environment } from 'src/env/environment';
import { Observable } from 'rxjs';
import { PagedResults } from 'src/app/shared/model/paged-results.model';
import { Profile } from './model/profile.model';
import { Journal } from './model/journal.model';
import { TourPreference } from './tour-preference/model/tour-preference.model';

@Injectable({
  providedIn: 'root',
})
export class StakeholdersService {
  constructor(private http: HttpClient) { }

  getMyJournals(): Observable<PagedResults<Journal>> {
    return this.http.get<PagedResults<Journal>>(
      environment.apiHost + 'tourist/journal/mine'
    );
  }
  addJournal(journal: Journal): Observable<Journal> {
    return this.http.post<Journal>(
      environment.apiHost + 'tourist/journal',
      journal
    );
  }
  editJournal(
    id: number,
    dto: { title: string; content: string }
  ): Observable<Journal> {
    return this.http.put<Journal>(
      environment.apiHost + 'tourist/journal/' + id,
      dto
    );
  }
  deleteJournal(id: number): Observable<Journal> {
    return this.http.delete<Journal>(
      environment.apiHost + 'tourist/journal/' + id
    );
  }

  getMeetUps(): Observable<PagedResults<MeetUp>> {
    return this.http.get<PagedResults<MeetUp>>(
      environment.apiHost + 'author/meetup'
    );
  }

  getMyMeetUps(): Observable<PagedResults<MeetUp>> {
    return this.http.get<PagedResults<MeetUp>>(
      environment.apiHost + 'author/meetup/my'
    );
  }

  deleteMeetUp(id: number): Observable<MeetUp> {
    return this.http.delete<MeetUp>(
      environment.apiHost + 'author/meetup/' + id
    );
  }

  addMeetUp(meetUp: MeetUp): Observable<MeetUp> {
    return this.http.post<MeetUp>(
      environment.apiHost + 'author/meetup',
      meetUp
    );
  }

  updateMeetUp(meetUp: MeetUp): Observable<MeetUp> {
    return this.http.put<MeetUp>(
      environment.apiHost + 'author/meetup/' + meetUp.id,
      meetUp
    );
  }

  getProfile(id: number): Observable<Profile> {
    return this.http.get<Profile>(environment.apiHost + 'users/profile/' + id);
  }

  updateProfile(profile: Profile): Observable<Profile> {
    return this.http.put<Profile>(
      environment.apiHost + 'users/profile/',
      profile
    );
  }

  getPreferences(): Observable<TourPreference> {
    return this.http.get<TourPreference>(environment.apiHost + 'tourist/preferences/');
  }

  updatePreferences(pref: TourPreference): Observable<TourPreference> {
    return this.http.put<TourPreference>(environment.apiHost + 'tourist/preferences/', pref);
  }
}
