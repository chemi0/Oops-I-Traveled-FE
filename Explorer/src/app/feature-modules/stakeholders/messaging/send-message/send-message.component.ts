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
    const currentUser = this.authService.currentUser;
    
    // Check if token exists
    const token = localStorage.getItem('access-token');
    console.log("Token exists:", !!token);
    console.log("Token value (first 20 chars):", token ? token.substring(0, 20) + '...' : 'null');
    
    if (!currentUser || !currentUser.id) {
      alert("You must be logged in to send a message.");
      return;
    }
    
    console.log("SendMessage Debug:");
    console.log("- Current user:", currentUser);
    console.log("- SenderId:", currentUser.id);
    console.log("- ReceiverId:", this.receiverId);
    console.log("- Content:", this.content);

    this.messagingService.sendMessage({
      senderId: currentUser.id,
      receiverId: this.receiverId,
      content: this.content
    }).subscribe({
      next: () => {
        alert("Message sent!");
        this.content = '';
      },
      error: (e) => {
        console.error("Backend error:", e);
        console.error("Error status:", e.status);
        console.error("Error message:", e.message);
        console.error("Error details:", e.error);
        alert("Error: " + (e.error?.message || e.message || "Unknown error"));
      }

    });
  }
}
