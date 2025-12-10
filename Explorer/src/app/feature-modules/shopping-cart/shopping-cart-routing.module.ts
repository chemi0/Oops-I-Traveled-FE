import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { CartComponent } from './components/cart/cart.component';
import { ToursBrowserComponent } from './components/tours-browser/tours-browser.component';


const routes: Routes = [
  { path: '', component: CartComponent },
  { path: 'browse', component: ToursBrowserComponent }
];


@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule]
})
export class ShoppingCartRoutingModule {}
