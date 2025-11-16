import { Injectable } from '@angular/core';
import { HttpClient, HttpHeaders, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from 'src/env/environment';
import { RatingDto, RatingCreateDto, RatingUpdateDto, PagedResult } from '../models/rating.models';

@Injectable({ providedIn: 'root' })
export class RatingsService {
  private api = environment.apiHost;

  constructor(private http: HttpClient) {}

  private headers(): HttpHeaders {
    const t = localStorage.getItem('accessToken');
    return t ? new HttpHeaders({ Authorization: `Bearer ${t}` }) : new HttpHeaders();
  }

  // turist/autor
  mine(): Observable<RatingDto[]> {
    return this.http.get<RatingDto[]>(`${this.api}/api/ratings/me`, { headers: this.headers() });
  }
  create(dto: RatingCreateDto): Observable<RatingDto> {
    return this.http.post<RatingDto>(`${this.api}/api/ratings`, dto, { headers: this.headers() });
  }
  update(id: number, dto: RatingUpdateDto): Observable<RatingDto> {
    return this.http.put<RatingDto>(`${this.api}/api/ratings/${id}`, dto, { headers: this.headers() });
  }
  remove(id: number): Observable<void> {
    return this.http.delete<void>(`${this.api}/api/ratings/${id}`, { headers: this.headers() });
  }

  // admin list
  admin(page = 1, size = 10): Observable<PagedResult<RatingDto>> {
    const params = new HttpParams().set('page', page).set('size', size);
    return this.http.get<PagedResult<RatingDto>>(`${this.api}/api/administration/ratings`, {
      params, headers: this.headers()
    });
  }
}
