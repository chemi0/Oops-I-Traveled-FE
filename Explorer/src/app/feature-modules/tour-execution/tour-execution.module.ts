import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ProblemFormComponent } from './problem-form/problem-form.component';
import { ProblemComponent } from './problem/problem.component';
import { MaterialModule } from 'src/app/infrastructure/material/material.module';
import { ReactiveFormsModule } from '@angular/forms';
import { TouristMapComponent } from './tourist-map/tourist-map.component';
import { SharedModule } from 'src/app/shared/shared.module';

@NgModule({
  declarations: [
    ProblemFormComponent,
    ProblemComponent,
    TouristMapComponent
  ],
  imports: [
    CommonModule,
    MaterialModule,
    ReactiveFormsModule,
    SharedModule
  ],
  exports: [
    ProblemComponent,
    ProblemFormComponent
  ]
})
export class TourExecutionModule { }
