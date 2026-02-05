import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';

import { RatingCardComponent } from './components/rating-card/rating-card.component';
import { RatingListComponent } from './components/rating-list/rating-list.component';
import { RatingSandboxComponent } from './components/rating-sandbox/rating-sandbox.component';
import { RatingEditComponent } from './components/rating-edit/rating-edit.component';
import { RatingPanelComponent } from './components/rating-panel/rating-panel.component';
import { TourRatingComponent } from './components/tour-rating/tour-rating.component';

import { MaterialModule } from 'src/app/infrastructure/material/material.module';

@NgModule({
  declarations: [
    RatingCardComponent,
    RatingListComponent,
    RatingSandboxComponent,
    RatingEditComponent,
    RatingPanelComponent,
    TourRatingComponent,
  ],
  imports: [
    CommonModule,
    FormsModule,
    ReactiveFormsModule,
    MaterialModule,
  ],
  exports: [
    RatingPanelComponent,
    TourRatingComponent,
  ]
})
export class TourInfoModule {}
