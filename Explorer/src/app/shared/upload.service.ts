import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { environment } from 'src/env/environment';
import { Observable } from 'rxjs';

@Injectable({
  providedIn: 'root'
})
export class UploadService {

  constructor(private http: HttpClient) { }

  uploadImage(file: File): Observable<{ imageUrl: string }> {
    const formData = new FormData();
    formData.append('file', file);

    return this.http.post<{ imageUrl: string }>(
      environment.apiHost + 'upload/image',
      formData
    );
  }

  uploadVideo(file: File): Observable<{ videoUrl: string }> {
    const fd = new FormData();
    fd.append('file', file);
    return this.http.post<{ videoUrl: string }>(environment.apiHost + 'upload/video', fd);
  }
}
