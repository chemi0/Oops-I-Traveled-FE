import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';

import { CartComponent } from './components/cart/cart.component';
import { CheckoutDialogComponent } from './components/checkout-dialog/checkout-dialog.component';
import { ToursBrowserComponent } from './components/tours-browser/tours-browser.component';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';

import { BundlesBrowserComponent } from './components/bundles-browser/bundles-browser.component';
import { BundleConfirmationDialogComponent } from './components/bundle-confirmation-dialog/bundle-confirmation-dialog.component';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatSnackBarModule } from '@angular/material/snack-bar';

// Angular Material
import { MatDialogModule } from '@angular/material/dialog';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatListModule } from '@angular/material/list';
import { MatCheckboxModule } from '@angular/material/checkbox';
import { MatSelectModule } from '@angular/material/select';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { AuthorCouponCreateComponent } from './components/coupons/author-coupon-create.component';

@NgModule({
  declarations: [CartComponent, CheckoutDialogComponent, ToursBrowserComponent, BundlesBrowserComponent, BundleConfirmationDialogComponent, AuthorCouponCreateComponent],
  imports: [
    CommonModule,
    FormsModule,
    ReactiveFormsModule,

    MatFormFieldModule,
    MatInputModule,
    MatDialogModule,
    MatButtonModule,
    MatIconModule,
    MatListModule,
    MatCheckboxModule,
    MatSelectModule,
    MatFormFieldModule,
    MatProgressSpinnerModule,
    MatSnackBarModule
  ],
  exports: [
    CartComponent, // ⬅️ da može da se koristi kao <app-cart>
  ],
})
export class ShoppingCartModule { }
