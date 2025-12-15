import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from 'src/env/environment';
import { PagedResults } from 'src/app/shared/model/paged-results.model';
import { Tour } from '../../tour-authoring/model/tour.model';

@Injectable({
  providedIn: 'root'
})
export class PublishedToursService {

  constructor(private http: HttpClient) {}

  getPublished(page: number = 0, pageSize: number = 10): Observable<PagedResults<Tour>> {
    return this.http.get<PagedResults<Tour>>(
      environment.apiHost + `tourist/tours?page=${page}&pageSize=${pageSize}`
    );
  }
}
