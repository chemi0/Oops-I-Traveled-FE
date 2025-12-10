import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { BehaviorSubject, Observable, switchMap, tap } from 'rxjs';
import { environment } from 'src/env/environment';
import { ShoppingCart } from '../models/shopping-cart.model';

@Injectable({
  providedIn: 'root'
})
export class ShoppingCartService {

  private api = environment.apiHost + 'tourist/cart';

  // GLOBALNI STORE ZA KORPU
  private cartSubject = new BehaviorSubject<ShoppingCart | null>(null);
  cart$ = this.cartSubject.asObservable();

  constructor(private http: HttpClient) {}

  // Učitaj korpu i snimi u BehaviorSubject
  getCart(): Observable<ShoppingCart> {
    return this.http.get<ShoppingCart>(this.api).pipe(
      tap(cart => this.cartSubject.next(cart))
    );
  }

  addToCart(tourId: number): Observable<ShoppingCart> {
  return this.http.post<ShoppingCart>(`${this.api}/add/${tourId}`, {}).pipe(
    tap(cart => this.cartSubject.next(cart))
  );
}

removeFromCart(tourId: number): Observable<ShoppingCart> {
  return this.http.delete<ShoppingCart>(`${this.api}/remove/${tourId}`).pipe(
    tap(cart => this.cartSubject.next(cart))
  );
}

}
