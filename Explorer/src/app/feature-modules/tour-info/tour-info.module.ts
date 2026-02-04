import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';

import { RatingCardComponent } from './components/rating-card/rating-card.component';
import { RatingListComponent } from './components/rating-list/rating-list.component';
import { RatingSandboxComponent } from './components/rating-sandbox/rating-sandbox.component';
import { RatingEditComponent } from './components/rating-edit/rating-edit.component';
import { FormsModule } from '@angular/forms';
import { RatingPanelComponent } from './components/rating-panel/rating-panel.component';
import { MaterialModule } from 'src/app/infrastructure/material/material.module';


@NgModule({
  declarations: [
    RatingCardComponent,
    RatingListComponent,
    RatingSandboxComponent,
    RatingEditComponent,
    RatingPanelComponent, // Temporary component for testing
  ],
  imports: [
    CommonModule,
    FormsModule,
    MaterialModule,
  ],
  exports: [
    RatingPanelComponent,
  ]
})
export class TourInfoModule { }