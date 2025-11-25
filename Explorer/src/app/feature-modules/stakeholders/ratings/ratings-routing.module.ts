import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { MyRatingsComponent } from './pages/my-ratings/my-ratings.component';
import { AdminRatingsComponent } from './pages/admin-ratings/admin-ratings.component';
import { RateAppComponent } from './pages/rate-app/rate-app.component';
import { AuthGuard } from 'src/app/infrastructure/auth/auth.guard';

const routes: Routes = [
  { path: '', component: MyRatingsComponent, canActivate: [AuthGuard] },           // /ratings
  { path: 'new', component: RateAppComponent, canActivate: [AuthGuard] },        // /ratings/new
  { path: 'edit/:id', component: RateAppComponent, canActivate: [AuthGuard] },    // /ratings/edit/:id
  { path: 'admin', component: AdminRatingsComponent, canActivate: [AuthGuard] }    // /ratings/admin
];

@NgModule({ imports: [RouterModule.forChild(routes)], exports: [RouterModule] })
export class RatingsRoutingModule {}
