import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';

// Layout / core
import { HomeComponent } from 'src/app/feature-modules/layout/home/home.component';
import { LoginComponent } from 'src/app/infrastructure/auth/login/login.component';
import { RegistrationComponent } from 'src/app/infrastructure/auth/registration/registration.component';

// Guards
import { AuthGuard } from 'src/app/infrastructure/auth/auth.guard';

// Administration
import { EquipmentComponent } from 'src/app/feature-modules/administration/equipment/equipment.component';
import { FacilityComponent } from 'src/app/feature-modules/administration/facility/facility.component';
import { MonumentComponent } from 'src/app/feature-modules/administration/monument/monument.component';
import { UserManagementComponent } from 'src/app/feature-modules/administration/user-management/user-management.component';
import { BlogListComponent } from 'src/app/feature-modules/blog/blog-list/blog-list.component';
import { BlogFormComponent } from 'src/app/feature-modules/blog/blog-form/blog-form.component';
import { BlogFeedComponent } from 'src/app/feature-modules/blog/blog-feed/blog-feed.component';
import { BlogViewComponent } from 'src/app/feature-modules/blog/blog-view/blog-view.component';

// Stakeholders
import { ProblemComponent } from 'src/app/feature-modules/stakeholders/problem/problem.component';
import { MeetupComponent } from 'src/app/feature-modules/stakeholders/meetup/meetup.component';
import { ProfileComponent } from 'src/app/feature-modules/stakeholders/profile/profile.component';
import { JournalComponent } from 'src/app/feature-modules/stakeholders/journals/journals.component';
import { JournalFormComponent } from 'src/app/feature-modules/stakeholders/journals/journal-form/journal-form.component';
import { JournalDetailsComponent } from 'src/app/feature-modules/stakeholders/journals/journal-details/journal-details.component';
import { TourPreferenceComponent } from 'src/app/feature-modules/stakeholders/tour-preference/tour-preference-form/tour-preference.component';
import { NotificationsComponent } from 'src/app/feature-modules/stakeholders/notifications/notifications.component';
import { AuthorProblemsComponent } from 'src/app/feature-modules/stakeholders/author-problems/author-problems.component';

// Tours
import { ToursFormComponent } from 'src/app/feature-modules/tour-authoring/tour-form/tour-form.component';
import { MyToursComponent } from 'src/app/feature-modules/tour-authoring/my-tours/my-tours.component';
import { LocalPlacesComponent } from 'src/app/feature-modules/tour-authoring/local-places/local-places.component';
import { SalesListComponent } from 'src/app/feature-modules/tour-authoring/sales-list/sales-list.component';
import { SaleFormComponent } from 'src/app/feature-modules/tour-authoring/sale-form/sale-form.component';
import { BundlesComponent } from 'src/app/feature-modules/tour-authoring/bundles/bundles.component';
import { AllToursBrowserComponent } from 'src/app/feature-modules/tour-authoring/all-tours-browser/all-tours-browser.component';
import { TourDetailsComponent } from 'src/app/feature-modules/tour-authoring/tour-details/tour-details.component';

// Shopping cart
import { ToursBrowserComponent } from 'src/app/feature-modules/shopping-cart/components/tours-browser/tours-browser.component';
import { TokensComponent } from 'src/app/feature-modules/shopping-cart/components/tokens/tokens.component';
import { BundlesBrowserComponent } from 'src/app/feature-modules/shopping-cart/components/bundles-browser/bundles-browser.component';
import { AuthorCouponCreateComponent } from 'src/app/feature-modules/shopping-cart/components/coupons/author-coupon-create.component';

// Tour execution
import { TouristMapComponent } from 'src/app/feature-modules/tour-execution/tourist-map/tourist-map.component';
import { TouristLocationComponent } from 'src/app/feature-modules/tour-execution/tourist-location/tourist-location.component';
import { PersonEquipmentComponent } from 'src/app/feature-modules/tour-execution/personEquipment/personEquipment.component';
import { ActiveTourComponent } from 'src/app/feature-modules/tour-execution/active-tour/active-tour.component';
import { AvailableToursComponent } from 'src/app/feature-modules/tour-execution/available-tours/available-tours.component';
import { AdminProblemsComponent } from 'src/app/feature-modules/stakeholders/admin-problems/admin-problems.component';
import { ProblemDetailsComponent } from 'src/app/feature-modules/stakeholders/problem-details/problem-details.component';

import { EncounterControlsComponent } from 'src/app/feature-modules/encounters/encounter-controls/encounter-controls.component';
import { EncounterMapComponent } from 'src/app/feature-modules/encounters/encounter-map/encounter-map.component';
import { ActiveEncountersComponent } from 'src/app/feature-modules/encounters/active-encounters/active-encounters.component';

// Tour info
import { RatingSandboxComponent } from '../../feature-modules/tour-info/components/rating-sandbox/rating-sandbox.component';
import { TourRatingComponent } from 'src/app/feature-modules/tour-info/components/tour-rating/tour-rating.component';


// Local Foods  
import { LocalFoodsComponent } from '../../feature-modules/local-foods/local-foods.component';
import { UnifiedMapComponent } from 'src/app/shared/unified-map/unified-map.component';
import { PasskeyManagementComponent } from 'src/app/infrastructure/auth/passkey-management/passkey-management.component';
const routes: Routes = [
  // Default
  { path: '', redirectTo: 'home', pathMatch: 'full' },

  // Public
  { path: 'home', component: HomeComponent },
  { path: 'login', component: LoginComponent },
  { path: 'register', component: RegistrationComponent },
  { path: 'unified-map', component: UnifiedMapComponent },

  // Shopping cart
  { path: 'browse', component: AllToursBrowserComponent },
  { path: 'tour-details/:id', component: TourDetailsComponent },
  { path: 'shopping-cart', component: ToursBrowserComponent, canActivate: [AuthGuard] },
  { path: 'tokens', component: TokensComponent, canActivate: [AuthGuard] },
  { path: 'bundle-browser', component: BundlesBrowserComponent, canActivate: [AuthGuard] },

  // Administration
  { path: 'equipment', component: EquipmentComponent, canActivate: [AuthGuard] },
  { path: 'facility', component: FacilityComponent, canActivate: [AuthGuard], data: { roles: ['administrator'] } },
  { path: 'monument', component: MonumentComponent, canActivate: [AuthGuard], data: { roles: ['administrator'] } },
  { path: 'users', component: UserManagementComponent, canActivate: [AuthGuard] },

  // Stakeholders
  { path: 'problems', component: ProblemComponent, canActivate: [AuthGuard] },
  { path: 'tourist-location', component: TouristLocationComponent, canActivate: [AuthGuard] },
  { path: 'notifications', component: NotificationsComponent, canActivate: [AuthGuard] },
  { path: 'author-problems', component: AuthorProblemsComponent, canActivate: [AuthGuard] },

  // Author / Blogs
  { path: 'my-blogs', component: BlogListComponent, canActivate: [AuthGuard] },
  { path: 'create-blog', component: BlogFormComponent, canActivate: [AuthGuard] },
  { path: 'edit-blog/:id', component: BlogFormComponent, canActivate: [AuthGuard] },
  { path: 'blogs', component: BlogFeedComponent, canActivate: [AuthGuard] },          //list of visible blogs
  { path: 'blogs/:id', component: BlogViewComponent, canActivate: [AuthGuard] },

  // Encounters
  { path: 'encounter-controls', component: EncounterControlsComponent, canActivate: [AuthGuard], data: { roles: ['administrator'] } },
  { path: 'encounter-map', component: EncounterMapComponent, canActivate: [AuthGuard], data: { roles: ['tourist'] } },
  { path: 'active-encounters', component: ActiveEncountersComponent, canActivate: [AuthGuard], data: { roles: ['tourist'] } },

  // Meetup & Tours
  { path: 'meetup', component: MeetupComponent, canActivate: [AuthGuard], data: { roles: ['author', 'tourist'] } },
  { path: 'profile/:id', component: ProfileComponent, canActivate: [AuthGuard] },
  { path: 'tour/:id', component: ToursFormComponent, canActivate: [AuthGuard] },
  { path: 'tour-form', component: ToursFormComponent, canActivate: [AuthGuard] },
  { path: 'tour', component: MyToursComponent, canActivate: [AuthGuard] },

  // Tours
  { path: 'tour/new', component: ToursFormComponent, canActivate: [AuthGuard] },
  { path: 'tour/:id', component: ToursFormComponent, canActivate: [AuthGuard] },
  { path: 'manage-tours', component: MyToursComponent, canActivate: [AuthGuard] },

  // Sales
  { path: 'sales', component: SalesListComponent, canActivate: [AuthGuard], data: { roles: ['author'] } },
  { path: 'sale-form', component: SaleFormComponent, canActivate: [AuthGuard], data: { roles: ['author'] } },
  { path: 'sale-form/:id', component: SaleFormComponent, canActivate: [AuthGuard], data: { roles: ['author'] } },
  { path: 'bundles', component: BundlesComponent, canActivate: [AuthGuard], data: { roles: ['author'] } },
  { path: 'local-places', component: LocalPlacesComponent, canActivate: [AuthGuard], data: { roles: ['author'] } },

  // Problems
  { path: 'admin-problems', component: AdminProblemsComponent, canActivate: [AuthGuard] },
  { path: 'problem-details/:id', component: ProblemDetailsComponent, canActivate: [AuthGuard] },

  // Journals
  { path: 'journals', component: JournalComponent, canActivate: [AuthGuard] },
  { path: 'journals/new', component: JournalFormComponent, canActivate: [AuthGuard] },
  { path: 'journals/edit/:id', component: JournalFormComponent, canActivate: [AuthGuard] },
  { path: 'journals/:id', component: JournalDetailsComponent, canActivate: [AuthGuard] },


  {
  path: 'author/coupons',
  component: AuthorCouponCreateComponent,
  canActivate: [AuthGuard], data: { role: 'author' }
  },

  // Tour execution
  { path: 'tourist-map', component: TouristMapComponent, canActivate: [AuthGuard] },
  { path: 'tourist-location', component: TouristLocationComponent, canActivate: [AuthGuard] },
  { path: 'my-equipment', component: PersonEquipmentComponent, canActivate: [AuthGuard] },
  { path: 'available-tours', component: AvailableToursComponent, canActivate: [AuthGuard] },
  { path: 'active-tour', component: ActiveTourComponent, canActivate: [AuthGuard] },
  { path: 'active-tour/:tourId', component: ActiveTourComponent, canActivate: [AuthGuard] },

  // Tour info
  { path: 'rating-sandbox', component: RatingSandboxComponent},
  { 
  path: 'tour-rating/:id', 
  component: TourRatingComponent, 
  canActivate: [AuthGuard] 
  },

  // Preferences
  { path: 'preferences', component: TourPreferenceComponent, canActivate: [AuthGuard] },

  // Passkeys
  { path: 'passkeys', component: PasskeyManagementComponent, canActivate: [AuthGuard] },

  // Local Foods
  { path: 'local-foods', component: LocalFoodsComponent }, // svi (autor + turist)

  // Lazy-loaded modules
  {
    path: 'ratings',
    loadChildren: () =>
      import('src/app/feature-modules/stakeholders/ratings/ratings.module').then((m) => m.RatingsModule),
    canActivate: [AuthGuard],
  },
  {
    path: 'stakeholders/messaging',
    loadChildren: () =>
      import('src/app/feature-modules/stakeholders/messaging/messaging.module').then((m) => m.MessagingModule),
    canActivate: [AuthGuard],
  },

  // Fallback (MORA BITI POSLEDNJI)
  { path: '**', redirectTo: 'home' },
];

@NgModule({
  imports: [RouterModule.forRoot(routes)],
  exports: [RouterModule],
})
export class AppRoutingModule { }