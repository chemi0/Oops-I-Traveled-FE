import { Component, OnInit } from '@angular/core';
import { ActivatedRoute } from '@angular/router';
import { MessagingService, MessageDTO } from '../messaging.service';

@Component({
  selector: 'app-chat',
  templateUrl: './chat.component.html',
  styleUrls: ['./chat.component.css']
})
export class ChatComponent implements OnInit {

  conversationId!: number;
  messages: MessageDTO[] = [];
  userId: number = Number(localStorage.getItem("userId"));
  newMessage: string = '';

  // 🔥 polja za EDIT poruke
  editingMessageId: number | null = null;
  editText: string = "";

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
      next: (data) => {
        console.log("Loaded messages:", data);
        this.messages = data;
      },
      error: (err) => console.error(err)
    });
  }

  // 🔥 START EDIT
  startEdit(m: MessageDTO, event: Event) {
    event.stopPropagation();
    this.editingMessageId = m.id;
    this.editText = m.content;
  }

  // 🔥 SAVE EDIT
  saveEdit(messageId: number) {
    this.messagingService.editMessage(messageId, this.editText).subscribe({
      next: () => {
        const msg = this.messages.find(m => m.id === messageId);
        if (msg) msg.content = this.editText;
        this.editingMessageId = null;
      },
      error: (e) => console.error(e)
    });
  }

  // 🔥 CANCEL EDIT
  cancelEdit() {
    this.editingMessageId = null;
  }

  // 🗑 DELETE
  deleteMessage(id: number, event: Event) {
    event.stopPropagation();

    if (!confirm("Delete this message?")) return;

    this.messagingService.deleteMessage(id).subscribe({
      next: () => {
        this.messages = this.messages.filter(m => m.id !== id);
      },
      error: (err) => console.error(err)
    });
  }

 send() {
  const trimmed = this.newMessage.trim();
  if (!trimmed) return;

  const receiverId = this.messages.length > 0
    ? (this.messages[0].senderId === this.userId
        ? this.messages[0].receiverId
        : this.messages[0].senderId)
    : Number(this.route.snapshot.queryParamMap.get("receiverId"));

  this.messagingService.sendMessage({
    senderId: this.userId,
    receiverId,
    content: trimmed
  }).subscribe({
    next: () => {
      this.newMessage = '';
      this.load();
    }
  });
}

onEnter(event: Event) {
  const keyboardEvent = event as KeyboardEvent;

  if (keyboardEvent.shiftKey) {
    return;
  }

  event.preventDefault();
  this.send();
}



}
