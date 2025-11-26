import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';

import { MessagingHomeComponent } from './messaging-home/messaging-home.component';
import { ChatComponent } from './chat/chat.component';

const routes: Routes = [
  {
    path: '',
    component: MessagingHomeComponent
  },
  {
    path: 'conversations',
    component: MessagingHomeComponent
  },
  {
    path: 'chat/:id',
    component: ChatComponent
  }
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule]
})
export class MessagingRoutingModule { }
