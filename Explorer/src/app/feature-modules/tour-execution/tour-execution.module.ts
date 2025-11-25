import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ProblemFormComponent } from './problem-form/problem-form.component';
import { ProblemComponent } from './problem/problem.component';
import { PersonEquipmentComponent } from './personEquipment/personEquipment.component';
import { MaterialModule } from 'src/app/infrastructure/material/material.module';
import { ReactiveFormsModule } from '@angular/forms';

@NgModule({
  declarations: [
    ProblemFormComponent,
    ProblemComponent,
    PersonEquipmentComponent
  ],
  imports: [
    CommonModule,
    MaterialModule,
    ReactiveFormsModule
  ],
  exports: [
    ProblemComponent,
    ProblemFormComponent,
    PersonEquipmentComponent
  ]
})
export class TourExecutionModule { }
