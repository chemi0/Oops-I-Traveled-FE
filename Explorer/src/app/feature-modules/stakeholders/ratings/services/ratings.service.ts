import { Injectable } from '@angular/core';
import { HttpClient, HttpHeaders, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from 'src/env/environment';
import { RatingDto, RatingCreateDto, RatingUpdateDto, PagedResult } from '../models/rating.models';
import { AuthService } from 'src/app/infrastructure/auth/auth.service';
import { map } from 'rxjs/operators';

@Injectable({ providedIn: 'root' })
export class RatingsService {
  private api = environment.apiHost;

  constructor(private http: HttpClient, private auth: AuthService) {}

  private headers(): HttpHeaders {
    const t = localStorage.getItem('accessToken');
    return t ? new HttpHeaders({ Authorization: `Bearer ${t}` }) : new HttpHeaders();
  }

  /** Prefiks rute na BE-u na osnovu uloge (author | tourist). */
  private get prefix(): 'author' | 'tourist' {
    const role = (this.auth.currentUser?.role || '').toLowerCase();
    return role === 'author' ? 'author' : 'tourist';
  }

  // Korisnik turist/autor
  mine(): Observable<RatingDto[]> {
    return this.http.get<RatingDto[]>(
      `${this.api}${this.prefix}/ratings/me`,
      { headers: this.headers() }
    );
  }

  create(dto: RatingCreateDto): Observable<RatingDto> {
    return this.http.post<RatingDto>(
      `${this.api}${this.prefix}/ratings`,
      dto,
      { headers: this.headers() }
    );
  }
  update(id: number, dto: RatingUpdateDto): Observable<RatingDto> {
    return this.http.put<RatingDto>(
      `${this.api}${this.prefix}/ratings/${id}`,
      dto,
      { headers: this.headers() }
    );
  }

  remove(id: number): Observable<void> {
    return this.http.delete<void>(
      `${this.api}${this.prefix}/ratings/${id}`,
      { headers: this.headers() }
    );
  }

  // admin list
  admin(page = 1, size = 10): Observable<PagedResult<RatingDto>> {
    const params = new HttpParams().set('page', page).set('size', size);

    return this.http
      .get<any>(`${this.api}administration/ratings`, { params, headers: this.headers() })
      .pipe(
        map((r: any) => {
          if (r?.items && typeof r?.totalCount === 'number') {
            return r as PagedResult<RatingDto>;
          }
          // BE: { results, total, page, pageSize }
          if (Array.isArray(r?.results)) {
            return {
              items: r.results as RatingDto[],
              totalCount: typeof r.total === 'number' ? r.total : r.results.length,
              page: typeof r.page === 'number' ? r.page : page,
              size: typeof r.pageSize === 'number' ? r.pageSize : size,
            } as PagedResult<RatingDto>;
          }
          // plain lista
          if (Array.isArray(r)) {
            return { items: r as RatingDto[], totalCount: r.length, page, size } as PagedResult<RatingDto>;
          }
          // fallback
          return { items: [], totalCount: 0, page, size } as PagedResult<RatingDto>;
        })
      );
  }

}
