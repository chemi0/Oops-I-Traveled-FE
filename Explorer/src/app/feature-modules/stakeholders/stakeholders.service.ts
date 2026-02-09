import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { MeetUp } from './model/meetup.model';
import { environment } from 'src/env/environment';
import { Observable } from 'rxjs';
import { PagedResults } from 'src/app/shared/model/paged-results.model';
import { AuthorProfile, PersonInfo, Profile, TouristProfile } from './model/profile.model';
import { AddCollaboratorRequestDto, Journal, JournalCreateDto } from './model/journal.model';
import { TourPreference } from './tour-preference/model/tour-preference.model';
import { Problem, ProblemMessage } from './model/problem.model';
import { AuthService } from 'src/app/infrastructure/auth/auth.service';
import { Wallet } from './model/wallet.model';

@Injectable({
  providedIn: 'root',
})
export class StakeholdersService {

  constructor(private http: HttpClient, private authService: AuthService) { }

  private getRoleBasedEndpoint(): string {
    const role = this.authService.user$.value.role;
    if (role === 'author') return 'author';
    if (role === 'administrator') return 'admin';
    return 'tourist';
  }


  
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

  getMyJournals(): Observable<Journal[]> {
    return this.http.get<Journal[]>(environment.apiHost + 'tourist/journal/mine');
  }
 
  getJournalById(id: number) {
    return this.http.get<Journal>(environment.apiHost + 'tourist/journal/' + id);
  }

  addJournal(dto: JournalCreateDto): Observable<Journal> {
    return this.http.post<Journal>(environment.apiHost + 'tourist/journal', dto);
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
  deleteJournal(id: number): Observable<void> {
    return this.http.delete<void>(
      environment.apiHost + 'tourist/journal/' + id
    );
  }

  publishJournal(id: number) {
    return this.http.put(
      environment.apiHost + 'tourist/journal/' + id + '/publish',
      {}
    );
  }

  addJournalCollaborator(journalId: number, collaboratorUsername: string) {
    const body: AddCollaboratorRequestDto = { collaboratorUsername };
    return this.http.post<Journal>(
      environment.apiHost + `tourist/journal/${journalId}/collaborators`,
      body
    );
  }

  removeJournalCollaborator(journalId: number, collaboratorUserId: number) {
    return this.http.delete<Journal>(
      environment.apiHost + `tourist/journal/${journalId}/collaborators/${collaboratorUserId}`
    );
  }

  getProfile(id: number): Observable<Profile> {
    return this.http.get<Profile>(environment.apiHost + 'users/profile/' + id);
  }

  updateProfile(personInfo: PersonInfo): Observable<PersonInfo> {
    return this.http.put<PersonInfo>(
      environment.apiHost + 'users/profile/',
      personInfo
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

  getProblemsForAuthor(): Observable<PagedResults<Problem>> {
    return this.http.get<PagedResults<Problem>>(environment.apiHost + 'author/problems?page=0&pageSize=100')
  }

  getProblemsForAdmin(): Observable<PagedResults<Problem>> {
    return this.http.get<PagedResults<Problem>>(environment.apiHost + 'admin/problems?page=0&pageSize=100')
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

  // Set deadline for problem (Admin)
  setProblemDeadline(problemId: number, deadline: Date): Observable<Problem> {
    return this.http.put<Problem>(
      environment.apiHost + 'admin/problems/' + problemId + '/deadline', 
      { Deadline: deadline }
    );
  }

  closeProblem(problemId: number, comment?: string): Observable<Problem> {
    return this.http.put<Problem>(
      environment.apiHost + 'admin/problems/' + problemId + '/close',
      { Comment: comment }
    );
  }

  penalizeAuthor(problemId: number): Observable<any> {
    return this.http.post(
      environment.apiHost + 'admin/problems/' + problemId + '/penalize',
      {}
    );
  }

  // Get single problem by ID (works for all roles)
  getProblemById(problemId: number): Observable<Problem> {
    const endpoint = this.getRoleBasedEndpoint();
    return this.http.get<Problem>(environment.apiHost + endpoint + '/problems/' + problemId);
  }

  // Get messages for a problem (works for all roles)
  getProblemMessages(problemId: number): Observable<ProblemMessage[]> {
    const endpoint = this.getRoleBasedEndpoint();
    return this.http.get<ProblemMessage[]>(environment.apiHost + endpoint + '/problem-messages/' + problemId);
  }

  // Add message to problem (works for all roles)
  addProblemMessage(problemId: number, content: string): Observable<ProblemMessage> {
    const endpoint = this.getRoleBasedEndpoint();
    return this.http.post<ProblemMessage>(environment.apiHost + endpoint + '/problem-messages', { problemId, content });
  }

  // Change problem status (Tourist only)
  changeProblemStatus(problemId: number, status: number, comment?: string): Observable<Problem> {
    return this.http.put<Problem>(environment.apiHost + 'tourist/problems/' + problemId + '/status', { status, comment });
  }

  // Notification methods
  getNotifications(page: number = 0, pageSize: number = 100): Observable<PagedResults<any>> {
    return this.http.get<PagedResults<any>>(environment.apiHost + 'notifications?page=' + page + '&pageSize=' + pageSize);
  }

  getUnreadNotifications(): Observable<any[]> {
    return this.http.get<any[]>(environment.apiHost + 'notifications/unread');
  }

  markNotificationAsRead(notificationId: number): Observable<any> {
    return this.http.put(environment.apiHost + 'notifications/' + notificationId + '/mark-read', {});
  }

  deleteNotification(notificationId: number): Observable<void> {
    return this.http.delete<void>(environment.apiHost + 'notifications/' + notificationId);
  }

  getMyWallet(): Observable<Wallet> {
    return this.http.get<Wallet>(environment.apiHost + 'tourist/wallet');
  }

  getWalletForUser(userId: number): Observable<Wallet> {
    return this.http.get<Wallet>(environment.apiHost + 'tourist/wallet/' + userId);
  }

  updateWallet(wallet: Wallet): Observable<Wallet> {
    return this.http.put<Wallet>(environment.apiHost + 'tourist/wallet/' + wallet.id, wallet);
  }

  // dont have a proper dto for this
  activateMarker(markerId: number): Observable<object> {
    return this.http.post<object>(`${environment.apiHost}tourist/mapMarkers/activate?mapMarkerId=${markerId}`, {});
  }

  // Helper functions
  isTourist(profile: Profile): profile is TouristProfile {
    return profile.role === 'Tourist';
  }

  isAuthor(profile: Profile): profile is AuthorProfile {
      return profile.role === 'Author';
  }
}
