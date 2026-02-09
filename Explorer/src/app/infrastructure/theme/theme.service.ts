import { Injectable } from '@angular/core';
import { BehaviorSubject } from 'rxjs';

@Injectable({
  providedIn: 'root',
})
export class ThemeService {
  private readonly THEME_KEY = 'explorer-theme';
  private isDarkSubject = new BehaviorSubject<boolean>(this.loadTheme());

  isDark$ = this.isDarkSubject.asObservable();
  isDarkMode$ = this.isDark$; // Alias for compatibility

  constructor() {
    this.applyTheme(this.isDarkSubject.value);
  }

  toggle(): void {
    const newValue = !this.isDarkSubject.value;
    this.isDarkSubject.next(newValue);
    this.applyTheme(newValue);
    localStorage.setItem(this.THEME_KEY, newValue ? 'dark' : 'light');
  }

  toggleTheme(): void {
    // Alias for compatibility with development version
    this.toggle();
  }

  get isDark(): boolean {
    return this.isDarkSubject.value;
  }

  get isDarkMode(): boolean {
    // Alias for compatibility with development version
    return this.isDark;
  }

  private loadTheme(): boolean {
    // Check both keys for compatibility
    const saved = localStorage.getItem(this.THEME_KEY) || localStorage.getItem('theme');
    if (saved) {
      return saved === 'dark';
    }
    return window.matchMedia('(prefers-color-scheme: dark)').matches;
  }

  private applyTheme(isDark: boolean): void {
    if (isDark) {
      document.body.classList.add('dark-theme');
      document.body.classList.remove('light-theme');
    } else {
      document.body.classList.add('light-theme');
      document.body.classList.remove('dark-theme');
    }
  }
}
