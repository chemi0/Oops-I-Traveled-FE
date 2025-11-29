import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ProblemFormComponent } from './problem-form/problem-form.component';
import { ProblemComponent } from './problem/problem.component';
import { PersonEquipmentComponent } from './personEquipment/personEquipment.component';
import { MaterialModule } from 'src/app/infrastructure/material/material.module';
import { ReactiveFormsModule } from '@angular/forms';
import { TouristMapComponent } from './tourist-map/tourist-map.component';
import { SharedModule } from 'src/app/shared/shared.module';
import { TouristLocationComponent } from './tourist-location/tourist-location.component';


@NgModule({
  declarations: [
    ProblemFormComponent,
    ProblemComponent,
    TouristMapComponent,
    PersonEquipmentComponent,
    TouristLocationComponent
  ],
  imports: [
    CommonModule,
    MaterialModule,
    ReactiveFormsModule,
    SharedModule
  ],
  exports: [
    ProblemComponent,
    ProblemFormComponent,
    PersonEquipmentComponent,
    TouristLocationComponent
  ]
})
export class TourExecutionModule { }
