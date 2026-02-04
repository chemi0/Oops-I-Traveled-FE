import { Component } from '@angular/core';
import { FormControl, FormGroup, Validators } from '@angular/forms';
import { AuthService } from '../auth.service';
import { Router } from '@angular/router';
import { Login } from '../model/login.model';
import { PasskeyService } from '../passkey.service';

@Component({
  selector: 'xp-login',
  templateUrl: './login.component.html',
  styleUrls: ['./login.component.css']
})
export class LoginComponent {
  passkeySupported = false;
  passkeyLoading = false;

  constructor(
    private authService: AuthService,
    private router: Router,
    private passkeyService: PasskeyService
  ) {
    this.passkeySupported = this.passkeyService.isPasskeySupported();
  }

  loginForm = new FormGroup({
    username: new FormControl('', [Validators.required]),
    password: new FormControl('', [Validators.required]),
  });

  login(): void {
    const login: Login = {
      username: this.loginForm.value.username || "",
      password: this.loginForm.value.password || "",
    };

    if (this.loginForm.valid) {
      this.authService.login(login).subscribe({
        next: (response) => {
          localStorage.setItem("userId", response.id.toString());
          localStorage.setItem("token", response.accessToken);
          this.router.navigate(['/']);
        },
        error: (e) => {
          console.error(e);
          alert("Login failed");
        }
      });
    }
  }

  async loginWithPasskey(): Promise<void> {
    this.passkeyLoading = true;
    try {
      const result = await this.passkeyService.loginWithPasskey();
      localStorage.setItem("userId", result.token.id.toString());
      localStorage.setItem("token", result.token.accessToken);
      this.authService.setUser();
      this.router.navigate(['/']);
    } catch (e: any) {
      console.error(e);
      if (e.name !== 'NotAllowedError') {
        alert("Passkey login failed");
      }
    } finally {
      this.passkeyLoading = false;
    }
  }
}
