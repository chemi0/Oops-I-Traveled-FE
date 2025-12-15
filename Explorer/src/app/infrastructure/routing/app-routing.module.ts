import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { HomeComponent } from 'src/app/feature-modules/layout/home/home.component';
import { LoginComponent } from '../auth/login/login.component';
import { EquipmentComponent } from 'src/app/feature-modules/administration/equipment/equipment.component';
import { FacilityComponent } from 'src/app/feature-modules/administration/facility/facility.component';
import { AuthGuard } from '../auth/auth.guard';

import { RegistrationComponent } from '../auth/registration/registration.component';
import { ProblemComponent } from 'src/app/feature-modules/stakeholders/problem/problem.component';
import { AuthorProblemsComponent } from 'src/app/feature-modules/stakeholders/author-problems/author-problems.component';
import { AdminProblemsComponent } from 'src/app/feature-modules/stakeholders/admin-problems/admin-problems.component';
import { ProblemDetailsComponent } from 'src/app/feature-modules/stakeholders/problem-details/problem-details.component';
import { NotificationsComponent } from 'src/app/feature-modules/stakeholders/notifications/notifications.component';
import { PersonEquipmentComponent } from 'src/app/feature-modules/tour-execution/personEquipment/personEquipment.component';
import { ToursFormComponent } from 'src/app/feature-modules/tour-authoring/tour-form/tour-form.component';
import { UserManagementComponent } from 'src/app/feature-modules/administration/user-management/user-management.component';
import { BlogListComponent } from 'src/app/feature-modules/blog/blog-list/blog-list.component';
import { BlogFormComponent } from 'src/app/feature-modules/blog/blog-form/blog-form.component';
import { MeetupComponent } from 'src/app/feature-modules/stakeholders/meetup/meetup.component';
import { ProfileComponent } from 'src/app/feature-modules/stakeholders/profile/profile.component';
import { JournalComponent } from 'src/app/feature-modules/stakeholders/journals/journals.component';
import { JournalFormComponent } from 'src/app/feature-modules/stakeholders/journals/journal-form/journal-form.component';
import { TouristLocationComponent } from 'src/app/feature-modules/tour-execution/tourist-location/tourist-location.component';
import { ToursBrowserComponent } from 'src/app/feature-modules/shopping-cart/components/tours-browser/tours-browser.component';
import { MyToursComponent } from 'src/app/feature-modules/tour-authoring/my-tours/my-tours.component';
import { TokensComponent } from 'src/app/feature-modules/shopping-cart/components/tokens/tokens.component';
import { TouristMapComponent } from 'src/app/feature-modules/tour-execution/tourist-map/tourist-map.component';
import { TourPreferenceComponent } from 'src/app/feature-modules/stakeholders/tour-preference/tour-preference-form/tour-preference.component';

const routes: Routes = [
  // Default redirect
  { path: '', pathMatch: 'full', redirectTo: 'home' },
  { path: 'home', component: HomeComponent },
  { path: 'login', component: LoginComponent },
  { path: 'register', component: RegistrationComponent },
  { path: 'tourist-map', component: TouristMapComponent, canActivate: [AuthGuard] },
  { path: 'my-equipment', component: PersonEquipmentComponent, canActivate: [AuthGuard] },
  { path: 'journals', component: JournalComponent, canActivate: [AuthGuard] },
  {
    path: 'journals/new',
    component: JournalFormComponent,
    canActivate: [AuthGuard],
  },
  {
    path: 'journals/edit/:id',
    component: JournalFormComponent,
    canActivate: [AuthGuard],
  },

  // Admin routes
  {
    path: 'equipment',
    component: EquipmentComponent,
    canActivate: [AuthGuard],
  },
  { path: 'facility', component: FacilityComponent, canActivate: [AuthGuard] },
  { path: 'users', component: UserManagementComponent, canActivate: [AuthGuard] },
  { path: 'admin-problems', component: AdminProblemsComponent, canActivate: [AuthGuard] },

  // Tourist routes
  { path: 'problems', component: ProblemComponent, canActivate: [AuthGuard] },
  { path: 'problem-details/:id', component: ProblemDetailsComponent, canActivate: [AuthGuard] },
  { path: 'notifications', component: NotificationsComponent, canActivate: [AuthGuard] },
  { path: 'tourist-location', component: TouristLocationComponent, canActivate: [AuthGuard] },

  // Author routes
  { path: 'author-problems', component: AuthorProblemsComponent, canActivate: [AuthGuard] },
  { path: 'my-blogs', component: BlogListComponent, canActivate: [AuthGuard] },
  {
    path: 'create-blog',
    component: BlogFormComponent,
    canActivate: [AuthGuard],
  },
  {
    path: 'edit-blog/:id',
    component: BlogFormComponent,
    canActivate: [AuthGuard],
  },

  // Profile
  { path: 'profile/:id', component: ProfileComponent },

  // Meetup & Tours
  { path: 'meetup', component: MeetupComponent, canActivate: [AuthGuard] },
  { path: 'tour/:id', component: ToursFormComponent, canActivate: [AuthGuard] },
  { path: 'tour', component: MyToursComponent, canActivate: [AuthGuard] },

  // Lazy loaded modules
  {
    path: 'ratings',
    loadChildren: () =>
      import(
        'src/app/feature-modules/stakeholders/ratings/ratings.module'
      ).then((m) => m.RatingsModule),
    canActivate: [AuthGuard],
  },

  {
    path: 'users',
    component: UserManagementComponent,
    canActivate: [AuthGuard],
  },

  // Tour Preferences
  { path: 'preferences', component: TourPreferenceComponent, canActivate: [AuthGuard] },

  // Fallback
  { path: '**', redirectTo: 'home' },
  { path: 'my-blogs', component: BlogListComponent, canActivate: [AuthGuard] },
  {
    path: 'create-blog',
    component: BlogFormComponent,
    canActivate: [AuthGuard],
  },
  { path: 'profile/:id', component: ProfileComponent },
  {
    path: 'edit-blog/:id',
    component: BlogFormComponent,
    canActivate: [AuthGuard],
  },
  {
    path: 'browse',
    component: ToursBrowserComponent,
  },
  { path: 'tokens', component: TokensComponent },

  { path: '**', redirectTo: 'browse' },

  {
    path: 'stakeholders/messaging',
    loadChildren: () =>
      import(
        'src/app/feature-modules/stakeholders/messaging/messaging.module'
      ).then((m) => m.MessagingModule),
    canActivate: [AuthGuard],
  },
  { path: 'meetup', component: MeetupComponent, canActivate: [AuthGuard] },
  { path: 'tour', component: ToursFormComponent, canActivate: [AuthGuard] },
];

@NgModule({
  imports: [RouterModule.forRoot(routes)],
  exports: [RouterModule],
})
export class AppRoutingModule {}
