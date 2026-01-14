import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule, FormsModule } from '@angular/forms';

import { MaterialModule } from 'src/app/infrastructure/material/material.module';
import { SharedModule } from 'src/app/shared/shared.module';

import { MyToursComponent } from './my-tours/my-tours.component';
import { ToursListComponent } from './tours-list/tours-list.component';
import { ToursFormComponent } from './tour-form/tour-form.component';
import { TransportTimeComponent } from './transport-time-form/transport-time.component';
import { TourKeypointsFormComponent } from './tour-keypoints-form/tour-keypoints-form.component';
import { TourEquipmentSelectorComponent } from './tour-equipment-selector/tour-equipment-selector.component';
import { FilterEquipmentPipe } from './pipes/filter-equipment.pipe';
import { MyBundlesComponent } from './my-bundles/my-bundles.component';
import { BundleFormComponent } from './bundle-form/bundle-form.component';

@NgModule({
  declarations: [
    MyToursComponent,
    ToursListComponent,
    ToursFormComponent,
    TourKeypointsFormComponent,
    TourEquipmentSelectorComponent,
    TransportTimeComponent,
    FilterEquipmentPipe,
    MyBundlesComponent,
    BundleFormComponent
  ],
  imports: [
    CommonModule,
    ReactiveFormsModule,
    FormsModule,
    MaterialModule,
    SharedModule
  ],
  exports: [
    MyToursComponent
  ]
})
export class TourAuthoringModule {}
