import { Component, OnInit } from '@angular/core';
import { PublishedToursService } from 'src/app/feature-modules/tour-execution/services/published-tours.service';
import { Tour } from 'src/app/feature-modules/tour-authoring/model/tour.model';
import { ShoppingCartService } from '../../services/shopping-cart.service';

@Component({
  selector: 'app-tours-browser',
  templateUrl: './tours-browser.component.html',
  styleUrls: ['./tours-browser.component.css']   //
})

export class ToursBrowserComponent implements OnInit {

  tours: Tour[] = [];
  cartItems: number[] = [];

  constructor(
    private publishedToursService: PublishedToursService,
    private cart: ShoppingCartService
  ) {}

  ngOnInit(): void {
    // Ucitavanje tura
    this.publishedToursService.getPublished().subscribe({
      next: (res) => (this.tours = res.results),
      error: (err) => console.error(err)
    });

    // Slusaj promene u korpi
    this.cart.cart$.subscribe(cart => {
      if (cart) this.cartItems = cart.items.map(i => i.tourId);
    });

    // inicijalno ucitavanje korpe
    this.cart.getCart().subscribe();
  }

  isInCart(tourId: number): boolean {
    return this.cartItems.includes(tourId);
  }

  addToCart(tour: Tour): void {
    if (this.isInCart(tour.id)) return;
    this.cart.addToCart(tour.id).subscribe();
  }
}
