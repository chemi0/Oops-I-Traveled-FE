import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RatingCardComponent } from './components/rating-card/rating-card.component';
import { RatingListComponent } from './components/rating-list/rating-list.component';
import { RatingSandboxComponent } from './components/rating-sandbox/rating-sandbox.component';


@NgModule({
  declarations: [
  
    RatingCardComponent,
    RatingListComponent,
    RatingSandboxComponent, // Temporary component for testing
  ],
  imports: [
    CommonModule
  ]
})
export class TourInfoModule { }
