import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';

import { MeetupComponent } from './meetup/meetup.component';
import { MeetupFormComponent } from './meetup-form/meetup-form.component';
import { MaterialModule } from 'src/app/infrastructure/material/material.module';
import { ReactiveFormsModule, FormsModule } from '@angular/forms';
import { ProfileFormComponent } from './profile-form/profile-form.component';
import { ProfileComponent } from './profile/profile.component';
import { JournalComponent } from './journals/journals.component';
import { JournalFormComponent } from './journals/journal-form/journal-form.component';
import { JournalDetailsComponent } from './journals/journal-details/journal-details.component';
import { TourPreferenceComponent } from './tour-preference/tour-preference-form/tour-preference.component';
import { ProblemComponent } from './problem/problem.component';
import { ProblemFormComponent } from './problem-form/problem-form.component';
import { AuthorProblemsComponent } from './author-problems/author-problems.component';
import { AdminProblemsComponent } from './admin-problems/admin-problems.component';
import { ProblemDetailsComponent } from './problem-details/problem-details.component';
import { NotificationsComponent } from './notifications/notifications.component';
import { SetDeadlineDialogComponent } from './set-deadline-dialog/set-deadline-dialog.component';
import { SharedModule } from 'src/app/shared/shared.module';

@NgModule({
  declarations: [
    MeetupComponent,
    MeetupFormComponent,
    ProfileComponent,
    ProfileFormComponent,
    JournalComponent,
    JournalFormComponent,
    JournalDetailsComponent,
    TourPreferenceComponent,
    ProblemComponent,
    ProblemFormComponent,
    AuthorProblemsComponent,
    AdminProblemsComponent,
    ProblemDetailsComponent,
    NotificationsComponent,
    SetDeadlineDialogComponent
  ],
  imports: [
    CommonModule,
    MaterialModule,
    ReactiveFormsModule,
    FormsModule,
    SharedModule,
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
    JournalComponent,
    JournalFormComponent,
    TourPreferenceComponent,
    ProblemComponent,
    ProblemFormComponent,
    AuthorProblemsComponent,
    AdminProblemsComponent,
    ProblemDetailsComponent,
    NotificationsComponent
  
  ],
})
export class StakeholdersModule { }
