import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule, FormsModule } from '@angular/forms';

// Angular Material Modules
import { MatCardModule } from '@angular/material/card';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatSelectModule } from '@angular/material/select';
import { MatTableModule } from '@angular/material/table';
import { MatChipsModule } from '@angular/material/chips';
import { MatSnackBarModule } from '@angular/material/snack-bar';
import { MatTooltipModule } from '@angular/material/tooltip';
import { MatDialogModule } from '@angular/material/dialog';
import { MatListModule } from '@angular/material/list'; // Add this
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner'; // Add this for mat-spinner

import { ToursFormComponent } from './tour-form/tour-form.component';
import { ToursListComponent } from './tours-list/tours-list.component';
import { MyToursComponent } from './my-tours/my-tours.component';
import { TransportTimeComponent } from './transport-time-form/transport-time.component';
import { MaterialModule } from 'src/app/infrastructure/material/material.module';
import { TourKeypointsFormComponent } from './tour-keypoints-form/tour-keypoints-form.component';
import { SharedModule } from 'src/app/shared/shared.module';
import { TourEquipmentSelectorComponent } from './tour-equipment-selector/tour-equipment-selector.component';
import { FilterEquipmentPipe } from './pipes/filter-equipment.pipe';
import { SalesListComponent } from './sales-list/sales-list.component';
import { SaleFormComponent } from './sale-form/sale-form.component';
import { BundlesComponent } from './bundles/bundles.component';
import { BundleFormComponent } from './bundle-form/bundle-form.component';
import { NgChartsModule } from 'ng2-charts';
import { AllToursBrowserComponent } from './all-tours-browser/all-tours-browser.component';
import { TourDetailsComponent } from './tour-details/tour-details.component';
import { TourInfoModule } from '../tour-info/tour-info.module';
import { LocalPlacesComponent } from './local-places/local-places.component';
import { AdministrationModule } from '../administration/administration.module';
import { TourMapMarkerFormComponent } from './tour-map-marker-form/tour-map-marker-form.component';
import { YouTubePlaylistSearchComponent } from './youtube-playlist-search/youtube-playlist-search.component';

@NgModule({
  declarations: [
    MyToursComponent,
    ToursListComponent,
    ToursFormComponent,
    TourKeypointsFormComponent,
    YouTubePlaylistSearchComponent,
    FilterEquipmentPipe,
    TourEquipmentSelectorComponent,
    TransportTimeComponent,
    SalesListComponent,
    SaleFormComponent,
    BundlesComponent,
    BundleFormComponent,
    AllToursBrowserComponent,
    TourDetailsComponent,
    LocalPlacesComponent,
    TourMapMarkerFormComponent,
  ],
  imports: [
    CommonModule,
    ReactiveFormsModule,
    FormsModule,
    MaterialModule,
    SharedModule,
    NgChartsModule,
    TourInfoModule,
    AdministrationModule,
    MatListModule, // Add this
    MatProgressSpinnerModule, // Add this,

  ],
  exports: [
    MyToursComponent,
  ],
})
export class TourAuthoringModule { }
