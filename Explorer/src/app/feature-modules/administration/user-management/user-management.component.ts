import { Component, OnInit } from '@angular/core';
import { finalize } from 'rxjs';
import { AdministrationService } from '../administration.service';
import { User } from '../model/user.model';

@Component({
  selector: 'xp-user-management',
  templateUrl: './user-management.component.html',
  styleUrls: ['./user-management.component.css']
})
export class UserManagementComponent implements OnInit {
  readonly header = 'User management';
  users: User[] = [];
  error?: string;

  constructor(private administrationService: AdministrationService) {}

  ngOnInit(): void {
    this.getAllUsers();
  }

  // Get ALL users
  getAllUsers(): void {
    this.error = undefined;
    this.administrationService.getUsers()
      .subscribe({
        next: (users) => this.users = users,
        error: () => this.error = 'Can\'t load users.'
      });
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
}