import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { PersonEquipmentComponent } from './personEquipment/personEquipment.component';
import { MaterialModule } from 'src/app/infrastructure/material/material.module';
import { ReactiveFormsModule } from '@angular/forms';
import { TouristMapComponent } from './tourist-map/tourist-map.component';
import { SharedModule } from 'src/app/shared/shared.module';
import { TouristLocationComponent } from './tourist-location/tourist-location.component';
import { ActiveTourComponent } from './active-tour/active-tour.component';


@NgModule({
  declarations: [
    TouristMapComponent,
    PersonEquipmentComponent,
    TouristLocationComponent,
    ActiveTourComponent
  ],
  imports: [
    CommonModule,
    MaterialModule,
    ReactiveFormsModule,
    SharedModule
  ],
  exports: [
    PersonEquipmentComponent,
    TouristLocationComponent,
    ActiveTourComponent
  ]
})
export class TourExecutionModule { }
