import { Injectable } from '@angular/core';
import { BehaviorSubject } from 'rxjs';

@Injectable({
    providedIn: 'root'
})
export class ThemeService {
    private darkMode = new BehaviorSubject<boolean>(this.getInitialTheme());
    isDarkMode$ = this.darkMode.asObservable();

    constructor() {
        this.applyTheme(this.darkMode.value);
    }

    private getInitialTheme(): boolean {
        const savedTheme = localStorage.getItem('theme');
        if (savedTheme) {
            return savedTheme === 'dark';
        }
        return window.matchMedia('(prefers-color-scheme: dark)').matches;
    }

    toggleTheme(): void {
        const newMode = !this.darkMode.value;
        this.darkMode.next(newMode);
        localStorage.setItem('theme', newMode ? 'dark' : 'light');
        this.applyTheme(newMode);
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

    get isDarkMode(): boolean {
        return this.darkMode.value;
    }
}
