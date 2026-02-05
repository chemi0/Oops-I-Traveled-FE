import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { LoginComponent } from './login/login.component';
import { MaterialModule } from '../material/material.module';
import { ReactiveFormsModule, FormsModule } from '@angular/forms';
import { RegistrationComponent } from './registration/registration.component';
import { PasskeyManagementComponent } from './passkey-management/passkey-management.component';



@NgModule({
  declarations: [
    LoginComponent,
    RegistrationComponent,
    PasskeyManagementComponent
  ],
  imports: [
    CommonModule,
    MaterialModule,
    ReactiveFormsModule,
    FormsModule
  ],
  exports: [
    LoginComponent,
    PasskeyManagementComponent
  ]
})
export class AuthModule { }
