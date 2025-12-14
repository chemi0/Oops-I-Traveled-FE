import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { MeetUp } from './model/meetup.model';
import { environment } from 'src/env/environment';
import { Observable } from 'rxjs';
import { PagedResults } from 'src/app/shared/model/paged-results.model';
import { Profile } from './model/profile.model';
import { Journal } from './model/journal.model';
import { TourPreference } from './tour-preference/model/tour-preference.model';
import { Problem } from './model/problem.model';

@Injectable({
  providedIn: 'root',
})
export class StakeholdersService {
  constructor(private http: HttpClient) { }
  
  getMeetUps(role: string): Observable<PagedResults<MeetUp>> {
    if (role === 'tourist') {
      return this.http.get<PagedResults<MeetUp>>(environment.apiHost + 'tourist/meetup');
    }
    return this.http.get<PagedResults<MeetUp>>(environment.apiHost + 'author/meetup');
  }

  getMyMeetUps(role: string): Observable<PagedResults<MeetUp>> {
    if (role === 'tourist') {
      return this.http.get<PagedResults<MeetUp>>(environment.apiHost + 'tourist/meetup/my');
    }
    return this.http.get<PagedResults<MeetUp>>(environment.apiHost + 'author/meetup/my');
  }

  deleteMeetUp(role: string, id: number): Observable<MeetUp> {
    if (role === 'tourist') {
      return this.http.delete<MeetUp>(environment.apiHost + 'tourist/meetup/' + id);
    }
    return this.http.delete<MeetUp>(environment.apiHost + 'author/meetup/' + id);
  }

  addMeetUp(role: string, meetUp: MeetUp): Observable<MeetUp> {
    if (role === 'tourist') {
      return this.http.post<MeetUp>(environment.apiHost + 'tourist/meetup', meetUp);
    }
    return this.http.post<MeetUp>(environment.apiHost + 'author/meetup', meetUp);
  }

  updateMeetUp(role: string, meetUp: MeetUp): Observable<MeetUp> {
    if (role === 'tourist') {
      return this.http.put<MeetUp>(environment.apiHost + 'tourist/meetup/' + meetUp.id, meetUp);
    }
    return this.http.put<MeetUp>(environment.apiHost + 'author/meetup/' + meetUp.id, meetUp);
  }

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
}
