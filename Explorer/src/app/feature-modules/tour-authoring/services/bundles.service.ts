import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { TourBundle } from '../model/tour-bundle.model';
import { environment } from 'src/env/environment';

@Injectable({
  providedIn: 'root'
})
export class BundlesService {
  private baseUrl = environment.apiHost + 'author/tour-bundles'; // <-- ovde

  constructor(private http: HttpClient) {}

  getMyBundles(): Observable<TourBundle[]> {
    return this.http.get<TourBundle[]>(`${this.baseUrl}/my`);
  }

  getBundle(id: number): Observable<TourBundle> {
    return this.http.get<TourBundle>(`${this.baseUrl}/${id}`);
  }

  createBundle(bundle: Partial<TourBundle>): Observable<TourBundle> {
    return this.http.post<TourBundle>(this.baseUrl, bundle);
  }

  updateBundle(id: number, bundle: Partial<TourBundle>): Observable<TourBundle> {
    return this.http.put<TourBundle>(`${this.baseUrl}/${id}`, bundle);
  }

  deleteBundle(id: number): Observable<void> {
    return this.http.delete<void>(`${this.baseUrl}/${id}`);
  }

  publishBundle(id: number): Observable<TourBundle> {
    return this.http.put<TourBundle>(`${this.baseUrl}/${id}/publish`, {});
  }

  archiveBundle(id: number): Observable<TourBundle> {
    return this.http.put<TourBundle>(`${this.baseUrl}/${id}/archive`, {});
  }

  activateBundle(id: number): Observable<TourBundle> {
    return this.http.put<TourBundle>(`${this.baseUrl}/${id}/activate`, {});
  }
}
