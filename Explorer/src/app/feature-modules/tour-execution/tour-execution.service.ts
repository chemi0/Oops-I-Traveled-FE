import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Problem } from './model/problem.model';
import { Facility } from './model/facility.model';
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

}
