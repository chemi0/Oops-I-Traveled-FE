import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReviewCardComponent } from './components/review-card/review-card.component';
import { ReviewListComponent } from './components/review-list/review-list.component';



@NgModule({
  declarations: [
    ReviewCardComponent,
    ReviewListComponent,
  ],
  imports: [
    CommonModule
  ]
})
export class TourInfoModule { }
