import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { EquipmentFormComponent } from './equipment-form/equipment-form.component';
import { EquipmentComponent } from './equipment/equipment.component';
import { FacilityComponent } from './facility/facility.component';
import { FacilityFormComponent } from './facility-form/facility-form.component';
import { MaterialModule } from 'src/app/infrastructure/material/material.module';
import { ReactiveFormsModule } from '@angular/forms';
import { UserManagementComponent } from './user-management/user-management.component';



@NgModule({
  declarations: [
    EquipmentFormComponent,
    EquipmentComponent,
    FacilityComponent,
    FacilityFormComponent,
    UserManagementComponent
  ],
  imports: [
    CommonModule,
    MaterialModule,
    ReactiveFormsModule
  ],
  exports: [
    EquipmentComponent,
    EquipmentFormComponent,
    FacilityComponent,
    FacilityFormComponent,
    UserManagementComponent
  ]
})
export class AdministrationModule { }
