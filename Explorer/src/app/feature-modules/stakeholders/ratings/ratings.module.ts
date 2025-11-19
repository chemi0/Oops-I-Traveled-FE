import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MatSnackBarModule } from '@angular/material/snack-bar';

import { RatingsRoutingModule } from './ratings-routing.module';
import { MyRatingsComponent } from './pages/my-ratings/my-ratings.component';
import { AdminRatingsComponent } from './pages/admin-ratings/admin-ratings.component';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { RateAppComponent } from './pages/rate-app/rate-app.component';

@NgModule({
  declarations: [
    MyRatingsComponent,
    AdminRatingsComponent,
    RateAppComponent
  ],
  imports: [
    CommonModule,
    RatingsRoutingModule,
    FormsModule,
    ReactiveFormsModule,
    MatSnackBarModule
  ]
})
export class RatingsModule { }
