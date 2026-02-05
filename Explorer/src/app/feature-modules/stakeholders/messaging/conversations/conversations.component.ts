import { Component, OnInit } from '@angular/core';
import { MessagingService, ConversationDTO } from '../messaging.service';
import { Router } from '@angular/router';

@Component({
  selector: 'app-conversations',
  templateUrl: './conversations.component.html',
  styleUrls: ['./conversations.component.css']
})
export class ConversationsComponent implements OnInit {

  conversations: ConversationDTO[] = [];
  userId: number = Number(localStorage.getItem("userId"));

  constructor(
    private messagingService: MessagingService,
    private router: Router
  ) {}

  ngOnInit(): void {
    this.loadConversations();

    this.messagingService.conversationChanged$.subscribe(() => {
      this.loadConversations();
    });
}


loadConversations() {
  this.messagingService.getUserConversations(this.userId).subscribe({
    next: (data) => {
      this.conversations = data;
      this.conversations.forEach(c => {
        c.otherUserName = this.getOtherUser(c);
        c.lastMessage = c.lastMessage?.trim()? c.lastMessage: "No messages";});
    },
    error: (err) => console.error(err)
  });
}


  openChat(c: ConversationDTO) {
    this.router.navigate(['/stakeholders/messaging/chat', c.id]);
  }

  getOtherUser(c: ConversationDTO): string {
    return this.userId === c.user1Id ? c.user2Username : c.user1Username;
  }
}
