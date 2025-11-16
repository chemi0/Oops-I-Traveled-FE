import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';

import { RatingsRoutingModule } from './ratings-routing.module';
import { MyRatingsComponent } from './pages/my-ratings/my-ratings.component';
import { AdminRatingsComponent } from './pages/admin-ratings/admin-ratings.component';
import { FormsModule } from '@angular/forms';


@NgModule({
  declarations: [
    MyRatingsComponent,
    AdminRatingsComponent
  ],
  imports: [
    CommonModule,
    RatingsRoutingModule,
    FormsModule
  ]
})
export class RatingsModule { }
