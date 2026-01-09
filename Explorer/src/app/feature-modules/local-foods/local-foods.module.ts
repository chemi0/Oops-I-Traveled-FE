import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { MaterialModule } from '../../infrastructure/material/material.module';
import { LocalFoodsComponent } from './local-foods.component';

@NgModule({
  declarations: [LocalFoodsComponent],
  imports: [
    CommonModule,
    FormsModule,
    MaterialModule
  ],
  exports: [LocalFoodsComponent] 
})
export class LocalFoodsModule {}
