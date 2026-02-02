import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MapComponent } from './map/map.component';
import { FilterPipe } from './pipes/filter.pipe';
import { UnifiedMapComponent } from './unified-map/unified-map.component';
import { LocalFoodsModule } from '../feature-modules/local-foods/local-foods.module';
import { FormsModule } from '@angular/forms';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatSelectModule } from '@angular/material/select';



@NgModule({
  declarations: [
    MapComponent,
    FilterPipe,
    UnifiedMapComponent,
  ],
  imports: [
    CommonModule,
    LocalFoodsModule,
    FormsModule,
    MatFormFieldModule,
    MatSelectModule
  ],
  exports: [
    MapComponent,
    FilterPipe,
    UnifiedMapComponent
  ]
})
export class SharedModule { }
