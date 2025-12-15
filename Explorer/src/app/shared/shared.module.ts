import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MapComponent } from './map/map.component';
import { FilterPipe } from './pipes/filter.pipe';



@NgModule({
  declarations: [
    MapComponent,
    FilterPipe
  ],
  imports: [
    CommonModule
  ],
  exports: [
    MapComponent,
    FilterPipe
  ]
})
export class SharedModule { }
