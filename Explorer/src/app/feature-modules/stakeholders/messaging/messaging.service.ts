import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from 'src/env/environment';

export interface SendMessageRequest {
  senderId: number;
  receiverId: number;
  content: string;
}

export interface MessageDTO {
  id: number;
  senderId: number;
  receiverId: number;
  conversationId: number;
  content: string;
  timestamp: string;
  editedAt?: string | null;
  deletedAt?: string | null;
}

export interface ConversationDTO {
  id: number;
  user1Id: number;
  user1Username: string;
  user2Id: number;
  user2Username: string;
  startedAt: string;
  lastMessageAt: string | null;
  otherUserName?: string; // Dodato polje za ime drugog korisnika
  lastMessage?: string;   // Dodato polje za poslednju poruku
  messages?: MessageDTO[]; // Dodato polje za poruke
}


@Injectable({
  providedIn: 'root'
})
export class MessagingService {

  private api = environment.apiHost + 'messages';

  constructor(private http: HttpClient) { }

  sendMessage(req: SendMessageRequest): Observable<MessageDTO> {
    return this.http.post<MessageDTO>(this.api, req);
  }

  getUserConversations(userId: number): Observable<ConversationDTO[]> {
    return this.http.get<ConversationDTO[]>(`${this.api}/conversations/${userId}`);
  }
  getConversationMessages(conversationId: number) {
  return this.http.get<MessageDTO[]>(`${this.api}/${conversationId}/messages`);
}

  deleteMessage(messageId: number): Observable<void> {
    return this.http.delete<void>(`${this.api}/${messageId}`);
  }
}
