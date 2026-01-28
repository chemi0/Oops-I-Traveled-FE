import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RatingCardComponent } from './components/rating-card/rating-card.component';
import { RatingListComponent } from './components/rating-list/rating-list.component';
import { RatingSandboxComponent } from './components/rating-sandbox/rating-sandbox.component';
import { RatingEditComponent } from './components/rating-edit/rating-edit.component';
import { FormsModule } from '@angular/forms';
import { TourRatingComponent } from './components/tour-rating/tour-rating.component';
import { ReactiveFormsModule } from '@angular/forms';


@NgModule({
  declarations: [
  
    RatingCardComponent,
    RatingListComponent,
    RatingSandboxComponent,
    RatingEditComponent,
    TourRatingComponent, // Temporary component for testing
  ],
  imports: [
    CommonModule,
    ReactiveFormsModule,
    FormsModule
  ]
})
export class TourInfoModule { }
