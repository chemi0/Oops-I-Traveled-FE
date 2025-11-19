import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { SendMessageComponent } from './send-message/send-message.component';
import { ConversationsComponent } from './conversations/conversations.component';
import { MessagingRoutingModule } from './messaging-routing.module';
import { FormsModule } from '@angular/forms';



@NgModule({
  declarations: [
    SendMessageComponent,
    ConversationsComponent
  ],
  imports: [
    CommonModule,
    FormsModule, 
    MessagingRoutingModule
  ]
})
export class MessagingModule { }
