import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { CartComponent } from './components/cart/cart.component';
import { ShoppingCartRoutingModule } from './shopping-cart-routing.module';
import { ToursBrowserComponent } from './components/tours-browser/tours-browser.component';


@NgModule({
  declarations: [
   CartComponent,
   ToursBrowserComponent
  ],
  imports: [
    CommonModule,
    ShoppingCartRoutingModule
  ]
})
export class ShoppingCartModule {}
