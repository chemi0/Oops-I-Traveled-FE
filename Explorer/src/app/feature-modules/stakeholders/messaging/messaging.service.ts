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
  content: string;
  timestamp: string;
}

export interface ConversationDTO {
  conversationId: number;
  otherUserName: string;
  lastMessage: string;
  lastMessageAt: string;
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

  deleteMessage(messageId: number): Observable<void> {
    return this.http.delete<void>(`${this.api}/${messageId}`);
  }
}
