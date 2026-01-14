import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';

import { CartComponent } from './components/cart/cart.component';
import { CheckoutDialogComponent } from './components/checkout-dialog/checkout-dialog.component';
import { ToursBrowserComponent } from './components/tours-browser/tours-browser.component';

// Angular Material
import { MatDialogModule } from '@angular/material/dialog';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatListModule } from '@angular/material/list';
import { MatCheckboxModule } from '@angular/material/checkbox';
import { MatSelectModule } from '@angular/material/select';
import { MatFormFieldModule } from '@angular/material/form-field';

@NgModule({
  declarations: [CartComponent, CheckoutDialogComponent, ToursBrowserComponent],
  imports: [
    CommonModule,
    FormsModule,

    MatDialogModule,
    MatButtonModule,
    MatIconModule,
    MatListModule,
    MatCheckboxModule,
    MatSelectModule,
    MatFormFieldModule,
  ],
  exports: [
    CartComponent, // ⬅️ da može da se koristi kao <app-cart>
  ],
})
export class ShoppingCartModule {}
