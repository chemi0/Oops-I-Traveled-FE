import { Component, OnInit } from '@angular/core';
import { MessagingService } from '../messaging.service';
import { AuthService } from 'src/app/infrastructure/auth/auth.service';
import { User } from 'src/app/feature-modules/administration/model/user.model';

@Component({
  selector: 'app-send-message',
  templateUrl: './send-message.component.html'
})
export class SendMessageComponent implements OnInit {

  receiverId: number = 0;
  content: string = '';
  allUsers: User[] = [];
  isLoadingUsers: boolean = true;

  constructor(
    private messagingService: MessagingService,
    private authService: AuthService
  ) {}

  ngOnInit(): void {
    this.loadUsers();
  }

  loadUsers(): void {
    this.isLoadingUsers = true;
    this.authService.getAllUsers().subscribe({
      next: (users) => {
        
        const currentUserId = this.authService.currentUser.id;
        
        this.allUsers = users.filter(user => 
          user.id !== currentUserId && user.isActive
        );
        
        this.isLoadingUsers = false;
      },
      error: (error) => {
        this.isLoadingUsers = false;
      }
    });
  }

sendMessage() {
  const trimmed = this.content.trim();

  if (!trimmed) {
    return; 
  }

  const currentUser = this.authService.currentUser;
  if (!currentUser?.id) {
    alert("You must be logged in to send a message.");
    return;
  }

  this.messagingService.sendMessage({
    senderId: currentUser.id,
    receiverId: this.receiverId,
    content: trimmed
  }).subscribe({
    next: () => {
      this.content = '';
    },
    error: (e) => console.error(e)
  });
}

}
