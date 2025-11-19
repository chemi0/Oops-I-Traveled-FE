import { Component, OnInit } from '@angular/core';
import { ActivatedRoute } from '@angular/router';
import { MessagingService, MessageDTO } from '../messaging.service';

@Component({
  selector: 'app-chat',
  templateUrl: './chat.component.html'
})
export class ChatComponent implements OnInit {

  conversationId!: number;
  messages: MessageDTO[] = [];
  userId: number = Number(localStorage.getItem("userId"));
  newMessage: string = '';

  constructor(
    private route: ActivatedRoute,
    private messagingService: MessagingService
  ) {}

  ngOnInit(): void {
    this.conversationId = Number(this.route.snapshot.paramMap.get("id"));
    this.load();
  }

  load() {
    this.messagingService.getConversationMessages(this.conversationId).subscribe({
      next: (data) => this.messages = data,
      error: (err) => console.error(err)
    });
  }

  send() {
    const receiverId =
      this.messages[0].senderId === this.userId
        ? this.messages[0].receiverId
        : this.messages[0].senderId;

    this.messagingService.sendMessage({
      senderId: this.userId,
      receiverId,
      content: this.newMessage
    }).subscribe({
      next: () => {
        this.newMessage = '';
        this.load();
      }
    });
  }
}
