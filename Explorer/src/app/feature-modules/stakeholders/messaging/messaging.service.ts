import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, Subject } from 'rxjs';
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
  otherUserName?: string;
  lastMessage?: string;
  messages?: MessageDTO[];
}

@Injectable({
  providedIn: 'root'
})
export class MessagingService {

  private api = environment.apiHost + 'messages';

  private _conversationChanged = new Subject<void>();
  conversationChanged$ = this._conversationChanged.asObservable();

  constructor(private http: HttpClient) { }

  sendMessage(req: SendMessageRequest): Observable<MessageDTO> {
    return new Observable(observer => {
      this.http.post<MessageDTO>(this.api, req).subscribe({
        next: (result) => {
          this._conversationChanged.next();   
          observer.next(result);
          observer.complete();
        },
        error: (err) => observer.error(err)
      });
    });
  }

  getUserConversations(userId: number): Observable<ConversationDTO[]> {
    return this.http.get<ConversationDTO[]>(`${this.api}/conversations/${userId}`);
  }

  getConversationMessages(conversationId: number) {
    return this.http.get<MessageDTO[]>(`${this.api}/${conversationId}/messages`);
  }

  deleteMessage(messageId: number): Observable<void> {
    return new Observable(observer => {
      this.http.delete<void>(`${this.api}/${messageId}`).subscribe({
        next: () => {
          this._conversationChanged.next();  
          observer.next();
          observer.complete();
        },
        error: (err) => observer.error(err)
      });
    });
  }

  editMessage(messageId: number, newContent: string) {
  return this.http.put(environment.apiHost + 'messages/' + messageId, {
    newContent: newContent
  });
}


}
