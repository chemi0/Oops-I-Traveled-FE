import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { AuthorTourLite, CouponDto, CreateCouponRequest } from '../models/coupon.model';
import { environment } from 'src/env/environment';

@Injectable({ providedIn: 'root' })
export class AuthorCouponService {
  private api = environment.apiHost;

  constructor(private http: HttpClient) {}

  // Autorove ture (za dropdown)
  getMyTours(): Observable<AuthorTourLite[]> {
    return this.http.get<AuthorTourLite[]>(`${this.api}/author/tours`);
  }

  // Kreiranje kupona
  createCoupon(req: CreateCouponRequest): Observable<CouponDto> {
    return this.http.post<CouponDto>(`${this.api}/author/coupons`, req);
  }

  // (opciono) lista kupona
  getMyCoupons(): Observable<CouponDto[]> {
    return this.http.get<CouponDto[]>(`${this.api}/author/coupons`);
  }

  // (opciono) deaktivacija
  deactivate(id: number): Observable<void> {
    return this.http.post<void>(`${this.api}/author/coupons/${id}/deactivate`, {});
  }

  // helper za generisanje 8-char koda
  generateCode(len = 8): string {
    const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'; // bez 0/O/1/I radi čitljivosti
    let out = '';
    for (let i = 0; i < len; i++) out += chars[Math.floor(Math.random() * chars.length)];
    return out;
  }
}
