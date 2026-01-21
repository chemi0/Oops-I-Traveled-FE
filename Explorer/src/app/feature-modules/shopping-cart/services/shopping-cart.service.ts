import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { BehaviorSubject, Observable, tap } from 'rxjs';
import { environment } from 'src/env/environment';
import { ShoppingCart } from '../models/shopping-cart.model';
import { TourPurchaseToken } from '../models/tour-purchase-token.model';

@Injectable({ providedIn: 'root' })
export class ShoppingCartService {
  private api = environment.apiHost + 'tourist/cart'; // ⬅️ bitno: ima /api/ po tvojoj ruti
  private cartSubject = new BehaviorSubject<ShoppingCart | null>(null);
  cart$ = this.cartSubject.asObservable();

  constructor(private http: HttpClient) { }

  getCart(): Observable<ShoppingCart> {
    return this.http
      .get<ShoppingCart>(this.api)
      .pipe(tap((cart) => this.cartSubject.next(cart)));
  }

  addToCart(tourId: number): Observable<ShoppingCart> {
    return this.http
      .post<ShoppingCart>(`${this.api}/add/${tourId}`, {})
      .pipe(tap((cart) => this.cartSubject.next(cart)));
  }

  removeFromCart(tourId: number): Observable<ShoppingCart> {
    return this.http
      .delete<ShoppingCart>(`${this.api}/remove/${tourId}`)
      .pipe(tap((cart) => this.cartSubject.next(cart)));
  }

  addBundleToCart(bundleId: number): Observable<ShoppingCart> {
    return this.http
      .post<ShoppingCart>(`${this.api}/add-bundle/${bundleId}`, {})
      .pipe(tap((cart) => this.cartSubject.next(cart)));
  }

  removeBundleFromCart(bundleId: number): Observable<ShoppingCart> {
    return this.http
      .delete<ShoppingCart>(`${this.api}/remove-bundle/${bundleId}`)
      .pipe(tap((cart) => this.cartSubject.next(cart)));
  }

  // ✅ backend: POST api/tourist/cart/checkout -> returns List<TourPurchaseTokenDto>
  checkout(): Observable<TourPurchaseToken[]> {
    return this.http.post<TourPurchaseToken[]>(`${this.api}/checkout`, {}).pipe(
      tap(() => this.cartSubject.next({ items: [], totalPrice: 0 }))
      // alternativa (sigurnije): tap(() => this.getCart().subscribe())
    );
  }
}
