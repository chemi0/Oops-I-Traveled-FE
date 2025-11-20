import { Component, OnInit } from '@angular/core';
import { AuthService } from 'src/app/infrastructure/auth/auth.service';
import { User } from 'src/app/infrastructure/auth/model/user.model';

@Component({
  selector: 'xp-navbar',
  templateUrl: './navbar.component.html',
  styleUrls: ['./navbar.component.css']
})
export class NavbarComponent implements OnInit {

  user: User | undefined;

  constructor(private authService: AuthService) {}

  ngOnInit(): void {
    this.authService.user$.subscribe(user => {
      this.user = user;
    });
  }

  // helperi za template
  get isLoggedIn(): boolean {
    return !!this.user && this.user.username !== '';
  }
  get isAdmin(): boolean {
    return (this.user?.role || '').toLowerCase() === 'administrator';
  }
  get isAuthorOrTourist(): boolean {
    const r = (this.user?.role || '').toLowerCase();
    return r === 'author' || r === 'tourist';
  }
  
  onLogout(): void {
    this.authService.logout();
  }
}
