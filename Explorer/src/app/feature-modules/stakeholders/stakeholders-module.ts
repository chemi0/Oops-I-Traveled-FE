import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';

@NgModule({
  declarations: [],
  imports: [
    CommonModule,
    RouterModule.forChild([
      {
        path: 'messaging',
        loadChildren: () =>
          import('./messaging/messaging.module').then(
            m => m.MessagingModule
          )
      }
    ])
  ]
})
export class StakeholdersModule {}
