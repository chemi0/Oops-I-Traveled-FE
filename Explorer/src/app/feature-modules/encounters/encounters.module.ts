import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { EncounterControlsComponent } from './encounter-controls/encounter-controls.component';
import { EncounterFormComponent } from './encounter-form/encounter-form.component';
import { EncounterMapComponent } from './encounter-map/encounter-map.component';
import { MaterialModule } from '../../infrastructure/material/material.module';
import { ReactiveFormsModule } from '@angular/forms';
import { SharedModule } from '../../shared/shared.module';

@NgModule({
  declarations: [
    EncounterControlsComponent,
    EncounterFormComponent,
    EncounterMapComponent
  ],
  imports: [
    CommonModule,
    MaterialModule,
    ReactiveFormsModule,
    SharedModule
  ],
  exports: [
    EncounterControlsComponent,
    EncounterFormComponent,
    EncounterMapComponent
  ]
})
export class EncountersModule { }
