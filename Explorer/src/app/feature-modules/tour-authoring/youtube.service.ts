import { Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from 'src/env/environment';

export interface YouTubePlaylistDto {
  id: string;
  title: string;
  description: string;
  thumbnailUrl: string;
  videoCount: number;
}

@Injectable({
  providedIn: 'root'
})
export class YouTubeService {
  private baseUrl = environment.apiHost + 'author/youtube';

  constructor(private http: HttpClient) {}

  searchPlaylists(query: string): Observable<YouTubePlaylistDto[]> {
    const params = new HttpParams().set('query', query);
    return this.http.get<YouTubePlaylistDto[]>(`${this.baseUrl}/search-playlists`, { params });
  }

  getPlaylistDetails(playlistId: string): Observable<YouTubePlaylistDto> {
    return this.http.get<YouTubePlaylistDto>(`${this.baseUrl}/playlists/${playlistId}`);
  }
}