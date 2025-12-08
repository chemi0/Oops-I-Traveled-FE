import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';

import { MeetupComponent } from './meetup/meetup.component';
import { MeetupFormComponent } from './meetup-form/meetup-form.component';
import { MaterialModule } from 'src/app/infrastructure/material/material.module';
import { ReactiveFormsModule } from '@angular/forms';
import { ProfileFormComponent } from './profile-form/profile-form.component';
import { ProfileComponent } from './profile/profile.component';
import { JournalComponent } from './journals/journals.component';
import { JournalFormComponent } from './journals/journal-form/journal-form.component';
import { TourPreferenceComponent } from './tour-preference/tour-preference-form/tour-preference.component';
import { ProblemComponent } from './problem/problem.component';
import { ProblemFormComponent } from './problem-form/problem-form.component';

@NgModule({
  declarations: [
    MeetupComponent,
    MeetupFormComponent,
    ProfileComponent,
    ProfileFormComponent,
    JournalComponent,
    JournalFormComponent,
    TourPreferenceComponent,
    ProblemComponent,
    ProblemFormComponent,
  ],
  imports: [
    CommonModule,
    MaterialModule,
    ReactiveFormsModule,
  ],
  exports: [
    MeetupComponent,
    MeetupFormComponent,
    ProfileComponent,
    ProfileFormComponent,
    JournalComponent,
    JournalFormComponent,
    TourPreferenceComponent,
    ProblemComponent,
    ProblemFormComponent,
  ],
})
export class StakeholdersModule { }
