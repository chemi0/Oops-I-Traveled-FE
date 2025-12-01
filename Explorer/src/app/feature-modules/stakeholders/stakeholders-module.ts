import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';

import { MeetupComponent } from './meetup/meetup.component';
import { MeetupFormComponent } from './meetup-form/meetup-form.component';
import { MaterialModule } from 'src/app/infrastructure/material/material.module';
import { ReactiveFormsModule } from '@angular/forms';
import { ProfileFormComponent } from './profile-form/profile-form.component';
import { ProfileComponent } from './profile/profile.component';
import { TourPreferenceComponent } from './tour-preference/tour-preference-form/tour-preference.component';
import { ProblemComponent } from './problem/problem.component';
import { ProblemFormComponent } from './problem-form/problem-form.component';

import { RouterModule } from '@angular/router';

@NgModule({
  declarations: [
    MeetupComponent,
    MeetupFormComponent,
    ProfileComponent,
    ProfileFormComponent,
    TourPreferenceComponent,
    ProblemComponent,
    ProblemFormComponent
  ],
  imports: [
    CommonModule,
    MaterialModule,
    ReactiveFormsModule,
    RouterModule.forChild([
      {
        path: 'messaging',
        loadChildren: () =>
          import('./messaging/messaging.module').then(
            m => m.MessagingModule
          )
      }
    ])
  ],
  exports: [
    MeetupComponent,
    MeetupFormComponent,
    ProfileComponent,
    ProfileFormComponent,
    TourPreferenceComponent,
    ProblemComponent,
    ProblemFormComponent
  ]
})
export class StakeholdersModule {}
