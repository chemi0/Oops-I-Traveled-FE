import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from 'src/env/environment';
import { ShoppingCart } from '../models/shopping-cart.model';

@Injectable({
  providedIn: 'root'
})
export class ShoppingCartService {

  private api = environment.apiHost + 'tourist/cart';

  constructor(private http: HttpClient) {}

  getCart(): Observable<ShoppingCart> {
    return this.http.get<ShoppingCart>(this.api);
  }

  addToCart(tourId: number): Observable<any> {
    return this.http.post(`${this.api}/add/${tourId}`, {});
  }

  removeFromCart(tourId: number): Observable<any> {
    return this.http.delete(`${this.api}/remove/${tourId}`);
  }
}
