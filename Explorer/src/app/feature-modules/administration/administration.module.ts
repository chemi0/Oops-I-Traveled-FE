import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { EquipmentFormComponent } from './equipment-form/equipment-form.component';
import { EquipmentComponent } from './equipment/equipment.component';
import { FacilityComponent } from './facility/facility.component';
import { FacilityFormComponent } from './facility-form/facility-form.component';
import { MaterialModule } from 'src/app/infrastructure/material/material.module';
import { ReactiveFormsModule, FormsModule } from '@angular/forms';
import { UserManagementComponent } from './user-management/user-management.component';
import { MonumentComponent } from './monument/monument.component';
import { SharedModule } from 'src/app/shared/shared.module';
import { MonumentFormComponent } from './monument-form/monument-form.component';

@NgModule({
  declarations: [
    EquipmentFormComponent,
    EquipmentComponent,
    FacilityComponent,
    FacilityFormComponent,
    UserManagementComponent,
    MonumentComponent,
    MonumentFormComponent,
  ],
  imports: [CommonModule, MaterialModule, ReactiveFormsModule, FormsModule, SharedModule],
  exports: [
    EquipmentComponent,
    EquipmentFormComponent,
    FacilityComponent,
    FacilityFormComponent,
    UserManagementComponent,
  ],
})
export class AdministrationModule { }
