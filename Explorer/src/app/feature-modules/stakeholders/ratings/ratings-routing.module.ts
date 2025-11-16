import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { MyRatingsComponent } from './pages/my-ratings/my-ratings.component';
import { AdminRatingsComponent } from './pages/admin-ratings/admin-ratings.component';

const routes: Routes = [
  { path: '', component: MyRatingsComponent },           // /ratings
  { path: 'admin', component: AdminRatingsComponent }    // /ratings/admin
];

@NgModule({ imports: [RouterModule.forChild(routes)], exports: [RouterModule] })
export class RatingsRoutingModule {}
