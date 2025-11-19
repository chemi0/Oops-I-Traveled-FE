import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';

import { MessagingRoutingModule } from './messaging-routing.module';

import { SendMessageComponent } from './send-message/send-message.component';
import { ConversationsComponent } from './conversations/conversations.component';
import { ChatComponent } from './chat/chat.component';

@NgModule({
  declarations: [
    SendMessageComponent,
    ConversationsComponent,
    ChatComponent
  ],
  imports: [
    CommonModule,
    FormsModule,
    MessagingRoutingModule
  ],
  exports: [
    ConversationsComponent,
    ChatComponent,
    SendMessageComponent  // nije obavezno, ali lepo je imati
  ]
})
export class MessagingModule { }
