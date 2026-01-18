import { Component, OnInit } from '@angular/core';
import { FormControl, FormGroup, Validators } from '@angular/forms';
import { AdministrationService } from '../administration.service';
import { User } from '../model/user.model';
import { StakeholdersService } from '../../stakeholders/stakeholders.service';
import { Wallet } from '../../stakeholders/model/wallet.model';

@Component({
  selector: 'xp-user-management',
  templateUrl: './user-management.component.html',
  styleUrls: ['./user-management.component.css']
})
export class UserManagementComponent implements OnInit {
  readonly header = 'User management';
  users: User[] = [];
  error?: string;
  showRegisterForm = false;
  readonly roles = [
    { label: 'Administrator', value: '0' },
    { label: 'Author', value: '1' }
  ];
  registerForm = new FormGroup({
    name: new FormControl(''),
    surname: new FormControl(''),
    username: new FormControl('', [Validators.required]),
    email: new FormControl('', [Validators.required, Validators.email]),
    password: new FormControl('', [Validators.required, Validators.minLength(8)]),
    role: new FormControl('0', [Validators.required])
  });
  userWallets: { [userId: number]: Wallet } = {};

  constructor(
    private administrationService: AdministrationService,
    private stakeholdersService: StakeholdersService
  ) { }

  ngOnInit(): void {
    this.getAllUsers();
  }

  // Get ALL users
  getAllUsers(): void {
    this.error = undefined;
    this.administrationService.getUsers()
      .subscribe({
        next: (users) => {
          this.users = users;
          this.fetchWallets();
        },
        error: () => this.error = 'Can\'t load users.'
      });
  }

  fetchWallets(): void {
    this.users.forEach(user => {
      if (Number(user.role) === 2) { // Tourist
        this.stakeholdersService.getWalletForUser(user.id).subscribe({
          next: (wallet) => {
            this.userWallets[user.id] = wallet;
          },
          error: () => {
            console.log(`Could not fetch wallet for user ${user.id}`);
          }
        });
      }
    });
  }

  updateWalletBalance(user: User): void {
    debugger;
    const wallet = this.userWallets[user.id];
    if (wallet) {
      this.stakeholdersService.updateWallet(wallet).subscribe({
        next: (updatedWallet) => {
          this.userWallets[user.id] = updatedWallet;
          alert(`Balance updated for ${user.username}`);
        },
        error: () => {
          alert(`Failed to update balance for ${user.username}`);
        }
      });
    }
  }

  convertRoleToSting(role: string): string {
    switch (Number(role)) {
      case 0:
        return 'Admin';
      case 1:
        return 'Author';
      case 2:
        return 'Tourist';
      default:
        return 'Uhhh';
    }
  }

  // Block Users
  blockUser(user: User): void {
    if (!user.isActive) {
      return;
    }

    const shouldBlock = confirm(`Are you sure you want to block ${user.username}?`);
    if (!shouldBlock) {
      return;
    }

    this.administrationService.blockUser(user.id)
      .subscribe({
        next: () => {
          const target = this.users.find(u => u.id === user.id);
          if (target) {
            target.isActive = false;
          }
        },
        error: () => this.error = 'Can\'t block user.'
      });
  }

  // Register Admins and Authors
  registerUser(): void {
    if (this.registerForm.invalid) {
      this.registerForm.markAllAsTouched();
      return;
    }

    const role = this.registerForm.value.role ?? '0';
    const payload = this.buildPayload();

    // Validation for username and email
    if (this.users.find(user => user.username === payload.username)) {
      this.error = 'Username already exists.';
      alert(this.error);
      return;
    }
    else if (this.users.find(user => user.email === payload.email)) {
      this.error = 'Email already exists.';
      alert(this.error);
      return;
    }

    if (Number(role) === 0) {
      this.administrationService.registerAdmin(payload).subscribe({
        next: () => this.handleSuccess(),
        error: () => this.error = "Can't register admin."
      });
    } else {
      this.administrationService.registerAuthor(payload).subscribe({
        next: () => this.handleSuccess(),
        error: () => this.error = "Can't register author."
      });
    }
  }

  toggleRegisterForm(): void {
    this.showRegisterForm = !this.showRegisterForm;
    if (!this.showRegisterForm) {
      this.resetRegisterForm();
    }
  }

  private handleSuccess(): void {
    this.getAllUsers();
    this.resetRegisterForm();
    this.showRegisterForm = false;
  }

  private resetRegisterForm(): void {
    this.registerForm.reset({ role: '0' });
  }

  private buildPayload() {
    const {
      username,
      password,
      email,
      name,
      surname,
      role
    } = this.registerForm.value;

    return {
      username: username ?? '',
      password: password ?? '',
      email: email ?? '',
      name: (name ?? '').trim() || 'Name',
      surname: (surname ?? '').trim() || 'Surname',
      role: role ?? '0'
    };
  }
}