import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from 'src/env/environment';
import { TourPurchaseToken } from '../models/tour-purchase-token.model';

@Injectable({ providedIn: 'root' })
export class TourPurchaseTokenService {
  private api = environment.apiHost + 'tourist/tour-purchase-tokens';

  constructor(private http: HttpClient) {}

  getMyTokens(): Observable<TourPurchaseToken[]> {
    return this.http.get<TourPurchaseToken[]>(`${this.api}/my`);
  }

  hasValidToken(tourId: number): Observable<boolean> {
    return this.http.get<boolean>(`${this.api}/has-valid`, {
      params: { tourId },
    });
  }
}
