import { Injectable } from '@angular/core';
import { marked } from 'marked';

@Injectable({
  providedIn: 'root'
})
export class UtilsService {

  constructor() { }

  loadImagePreview(file: File): Promise<string | ArrayBuffer> {
    return new Promise((resolve, reject) => {
      if (!file) return reject('No file provided');

      const reader = new FileReader();
      reader.onload = () => resolve(reader.result!);
      reader.onerror = (err) => reject(err);
      reader.readAsDataURL(file);
    });
  }

  markdownToPlain(md: string): string {
    const html = marked.parse(md || '');
    const tmp = document.createElement('div');
    tmp.innerHTML = html;
    return tmp.textContent || tmp.innerText || '';
  }
}
