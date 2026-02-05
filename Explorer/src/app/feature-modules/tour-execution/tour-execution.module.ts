import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { PersonEquipmentComponent } from './personEquipment/personEquipment.component';
import { MaterialModule } from 'src/app/infrastructure/material/material.module';
import { ReactiveFormsModule } from '@angular/forms';
import { TouristMapComponent } from './tourist-map/tourist-map.component';
import { SharedModule } from 'src/app/shared/shared.module';
import { TouristLocationComponent } from './tourist-location/tourist-location.component';
import { ActiveTourComponent } from './active-tour/active-tour.component';
import { AvailableToursComponent } from './available-tours/available-tours.component';
import { RouterModule } from '@angular/router';
import { StartTourDialogComponent } from './start-tour-dialog/start-tour-dialog.component';
import { WeatherForecastDialogComponent } from './weather-forecast-dialog/weather-forecast-dialog.component';
import { MatListModule } from '@angular/material/list';
import { HttpClientModule } from '@angular/common/http';
import { MarkerAwardComponent } from './marker-award/marker-award.component';
import { TourPlayerComponent } from './tour-player/tour-player.component';


@NgModule({
  declarations: [
    TouristMapComponent,
    PersonEquipmentComponent,
    TouristLocationComponent,
    ActiveTourComponent,
    AvailableToursComponent,
    StartTourDialogComponent,
    WeatherForecastDialogComponent,
    MarkerAwardComponent,
    TourPlayerComponent,
  ],
  imports: [
    CommonModule,
    RouterModule,
    MaterialModule,
    ReactiveFormsModule,
    SharedModule,
    MatListModule,
    HttpClientModule,
  ],
  exports: [
    PersonEquipmentComponent,
    TouristLocationComponent,
    ActiveTourComponent,
    AvailableToursComponent
  ]
})
export class TourExecutionModule { }