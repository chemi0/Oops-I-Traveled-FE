import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { CartComponent } from './components/cart/cart.component';
import { ToursBrowserComponent } from './components/tours-browser/tours-browser.component';


@NgModule({
  declarations: [
    CartComponent,
    ToursBrowserComponent
  ],
  imports: [
    CommonModule
  ],
  exports: [
    CartComponent,
    ToursBrowserComponent
  ]
})
export class ShoppingCartModule {}

