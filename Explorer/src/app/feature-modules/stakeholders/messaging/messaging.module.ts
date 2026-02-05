import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';

import { MessagingRoutingModule } from './messaging-routing.module';

import { SendMessageComponent } from './send-message/send-message.component';
import { ConversationsComponent } from './conversations/conversations.component';
import { ChatComponent } from './chat/chat.component';
import { MessagingHomeComponent } from './messaging-home/messaging-home.component';
import { MessageDatePipe } from './pipes/message-date.pipe';

@NgModule({
  declarations: [
    SendMessageComponent,
    ConversationsComponent,
    ChatComponent,
    MessageDatePipe,
    MessagingHomeComponent
  ],
  imports: [
    CommonModule,
    FormsModule,
    MessagingRoutingModule
  ],
  exports: [
    ConversationsComponent,
    ChatComponent,
    SendMessageComponent,
     MessagingHomeComponent 
  ]
})
export class MessagingModule { }
