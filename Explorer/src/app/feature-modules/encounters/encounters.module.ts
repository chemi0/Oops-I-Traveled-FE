import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { EncounterControlsComponent } from './encounter-controls/encounter-controls.component';
import { EncounterFormComponent } from './encounter-form/encounter-form.component';
import { EncounterMapComponent } from './encounter-map/encounter-map.component';
import { ActiveEncountersComponent } from './active-encounters/active-encounters.component';
import { MaterialModule } from '../../infrastructure/material/material.module';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { SharedModule } from '../../shared/shared.module';
import { TourExecutionModule } from '../tour-execution/tour-execution.module';

@NgModule({
  declarations: [
    EncounterControlsComponent,
    EncounterFormComponent,
    EncounterMapComponent,
    ActiveEncountersComponent
  ],
  imports: [
    CommonModule,
    MaterialModule,
    FormsModule,
    ReactiveFormsModule,
    SharedModule,
    TourExecutionModule
  ],
  exports: [
    EncounterControlsComponent,
    EncounterFormComponent,
    EncounterMapComponent,
    ActiveEncountersComponent
  ]
})
export class EncountersModule { }
