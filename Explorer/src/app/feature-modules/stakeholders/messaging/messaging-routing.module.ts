import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { SendMessageComponent } from './send-message/send-message.component';
import { ConversationsComponent } from './conversations/conversations.component';

const routes: Routes = [
  { path: 'send', component: SendMessageComponent },
  { path: 'conversations', component: ConversationsComponent },
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule]
})
export class MessagingRoutingModule { }
