import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';

import { SendMessageComponent } from './send-message/send-message.component';
import { ConversationsComponent } from './conversations/conversations.component';
import { ChatComponent } from './chat/chat.component';

const routes: Routes = [
  { path: 'send', component: SendMessageComponent },
  { path: 'conversations', component: ConversationsComponent },

  // ⬇⬇⬇ NOVO — prikaz poruka u jednoj konverzaciji
  { path: 'chat/:id', component: ChatComponent },

  // ⬇⬇⬇ Default redirect za messaging
  { path: '', redirectTo: 'conversations', pathMatch: 'full' }
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule]
})
export class MessagingRoutingModule { }
