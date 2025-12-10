import { Component, OnInit } from '@angular/core';
import { PublishedToursService } from 'src/app/feature-modules/tour-execution/services/published-tours.service';
import { Tour } from 'src/app/feature-modules/tour-authoring/model/tour.model';
import { ShoppingCartService } from '../../services/shopping-cart.service';

@Component({
  selector: 'app-tours-browser',
  templateUrl: './tours-browser.component.html'
})
export class ToursBrowserComponent implements OnInit {

  tours: Tour[] = [];

  constructor(
    private publishedToursService: PublishedToursService,
    private cart: ShoppingCartService
  ) {}

  ngOnInit(): void {
    this.publishedToursService.getPublished().subscribe({
      next: (res) => this.tours = res.results,
      error: (err) => console.error(err)
    });
  }

  addToCart(tour: Tour): void {
    this.cart.addToCart(tour.id).subscribe({
      next: () => console.log("Added to cart:", tour.title),
      error: err => console.error(err)
    });
  }
}
