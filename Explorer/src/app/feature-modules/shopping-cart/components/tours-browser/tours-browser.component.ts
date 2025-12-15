import { Component, OnInit } from '@angular/core';
import { PublishedToursService } from 'src/app/feature-modules/tour-execution/services/published-tours.service';
import { Tour } from 'src/app/feature-modules/tour-authoring/model/tour.model';
import { ShoppingCartService } from '../../services/shopping-cart.service';
import { TourPurchaseTokenService } from '../../services/tour-purchase-token.service';

@Component({
  selector: 'app-tours-browser',
  templateUrl: './tours-browser.component.html',
  styleUrls: ['./tours-browser.component.css'],
})
export class ToursBrowserComponent implements OnInit {
  tours: Tour[] = [];
  cartItems: number[] = [];

  // token status cache
  hasValidTokenByTourId: Record<number, boolean> = {};
  checkingTokenByTourId: Record<number, boolean> = {};

  constructor(
    private publishedToursService: PublishedToursService,
    private cart: ShoppingCartService,
    private tokenService: TourPurchaseTokenService
  ) {}

  ngOnInit(): void {
    // Ucitavanje tura
    this.publishedToursService.getPublished().subscribe({
      next: (res) => {
        this.tours = res.results;

        // nakon ucitavanja tura, proveri valid token za svaku
        this.preloadTokenValidity(this.tours.map((t) => t.id));
      },
      error: (err) => console.error(err),
    });

    // Slusaj promene u korpi
    this.cart.cart$.subscribe((cart) => {
      if (cart) this.cartItems = cart.items.map((i) => i.tourId);
      else this.cartItems = [];
    });

    // inicijalno ucitavanje korpe
    this.cart.getCart().subscribe();
  }

  private preloadTokenValidity(tourIds: number[]): void {
    tourIds.forEach((tourId) => {
      // da ne spamujemo requestove ako se ponovo pozove
      if (
        this.checkingTokenByTourId[tourId] ||
        this.hasValidTokenByTourId[tourId] !== undefined
      )
        return;

      this.checkingTokenByTourId[tourId] = true;

      this.tokenService.hasValidToken(tourId).subscribe({
        next: (has) => {
          this.hasValidTokenByTourId[tourId] = has;
          this.checkingTokenByTourId[tourId] = false;
        },
        error: () => {
          // fail-open: ako ne uspe provera, tretiraj kao da nema token
          this.hasValidTokenByTourId[tourId] = false;
          this.checkingTokenByTourId[tourId] = false;
        },
      });
    });
  }

  isInCart(tourId: number): boolean {
    return this.cartItems.includes(tourId);
  }

  hasValidToken(tourId: number): boolean {
    return this.hasValidTokenByTourId[tourId] === true;
  }

  isAddDisabled(tourId: number): boolean {
    return (
      this.isInCart(tourId) ||
      this.hasValidToken(tourId) ||
      this.checkingTokenByTourId[tourId] === true
    );
  }

  addToCart(tour: Tour): void {
    if (this.isAddDisabled(tour.id)) return;
    this.cart.addToCart(tour.id).subscribe();
  }
}
