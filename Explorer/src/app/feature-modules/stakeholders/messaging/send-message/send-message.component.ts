import { Component } from '@angular/core';
import { MessagingService } from '../messaging.service';

@Component({
  selector: 'app-send-message',
  templateUrl: './send-message.component.html'
})
export class SendMessageComponent {

receiverId: number = 0;
content: string = '';

  constructor(private messagingService: MessagingService) {}

  sendMessage() {
    const senderId = Number(localStorage.getItem("userId"));  // iz login-a

    this.messagingService.sendMessage({
      senderId,
      receiverId: this.receiverId,
      content: this.content
    }).subscribe({
      next: () => {
        alert("Poruka poslata!");
        this.content = '';
      },
      error: (e) => {
  console.error("Backend error:", e);
  alert("Greška: " + JSON.stringify(e.error));
}

    });
  }
}
