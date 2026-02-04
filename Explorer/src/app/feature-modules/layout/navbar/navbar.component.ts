import { Component, OnInit, OnDestroy, HostListener } from '@angular/core';
import { Router, NavigationEnd } from '@angular/router';
import { AuthService } from 'src/app/infrastructure/auth/auth.service';
import { User } from 'src/app/infrastructure/auth/model/user.model';
import { StakeholdersService } from '../../stakeholders/stakeholders.service';
import {
  Notification,
  NotificationType,
} from '../../stakeholders/notifications/notifications.component';
import { interval, Subscription } from 'rxjs';
import { filter } from 'rxjs/operators';

import { ThemeService } from 'src/app/infrastructure/theme/theme.service';

@Component({
  selector: 'xp-navbar',
  templateUrl: './navbar.component.html',
  styleUrls: ['./navbar.component.css'],
})
export class NavbarComponent implements OnInit, OnDestroy {
  isOpen = false;
  user: User | undefined;
  unreadNotifications: Notification[] = [];
  unreadCount: number = 0;
  showNotificationPanel: boolean = false;
  private pollingSubscription?: Subscription;
  private routerSubscription?: Subscription;

  constructor(
    private authService: AuthService,
    private stakeholdersService: StakeholdersService,
    private router: Router,
    public themeService: ThemeService
  ) { }

  toggleTheme(): void {
    this.themeService.toggleTheme();
  }

  ngOnInit(): void {
    this.authService.user$.subscribe((user) => {
      this.user = user;
      // Only load notifications for tourist and author, NOT for admin
      if (this.isLoggedIn && this.isAuthorOrTourist) {
        this.loadUnreadNotifications();
        this.startNotificationPolling();
      }
    });

    this.routerSubscription = this.router.events
      .pipe(filter((event) => event instanceof NavigationEnd))
      .subscribe(() => {
        if (this.isLoggedIn && this.isAuthorOrTourist) {
          this.loadUnreadNotifications();
        }
      });
  }

  ngOnDestroy(): void {
    if (this.pollingSubscription) {
      this.pollingSubscription.unsubscribe();
    }
    if (this.routerSubscription) {
      this.routerSubscription.unsubscribe();
    }
  }

  toggleDropdown(): void {
    this.isOpen = !this.isOpen;
  }

  closeDropdown(): void {
    this.isOpen = false;
  }

  // klik bilo gde van dropdown-a -> zatvori
  @HostListener('document:click')
  onDocumentClick(): void {
    this.isOpen = false;
  }

  // ESC -> zatvori
  @HostListener('document:keydown.escape')
  onEsc(): void {
    this.isOpen = false;
  }

  loadUnreadNotifications(): void {
    this.stakeholdersService.getUnreadNotifications().subscribe({
      next: (notifications) => {
        this.unreadNotifications = notifications.slice(0, 5);
        this.unreadCount = notifications.length;
      },
      error: (error) => {
        console.error('Error loading unread notifications:', error);
      },
    });
  }

  startNotificationPolling(): void {
    this.pollingSubscription = interval(30000).subscribe(() => {
      if (this.isLoggedIn && this.isAuthorOrTourist) {
        this.loadUnreadNotifications();
      }
    });
  }

  toggleNotificationPanel(): void {
    this.showNotificationPanel = !this.showNotificationPanel;
  }

  openNotification(notification: Notification): void {
    this.showNotificationPanel = false;

    this.stakeholdersService.markNotificationAsRead(notification.id).subscribe({
      next: () => {
        this.unreadCount = Math.max(0, this.unreadCount - 1);
        this.loadUnreadNotifications();
      },
      error: (error) => {
        console.error('Error marking notification as read:', error);
      },
    });

    if (notification.linkId) {
      this.router.navigate(['/problem-details', notification.linkId]);
    }
  }

  viewAllNotifications(): void {
    this.showNotificationPanel = false;
    this.router.navigate(['/notifications']);
  }

  getNotificationIcon(type: NotificationType): string {
    switch (type) {
      case NotificationType.ProblemReportMessage:
        return 'chat_bubble';
      case NotificationType.ProblemReportDeadline:
        return 'schedule';
      case NotificationType.ProblemDeadlineExpired:
        return 'alarm';
      case NotificationType.ProblemClosedByAdmin:
        return 'check_circle';
      case NotificationType.AuthorPenalized:
        return 'warning';
      default:
        return 'notifications';
    }
  }

  getNotificationClass(type: NotificationType): string {
    switch (type) {
      case NotificationType.ProblemReportMessage:
        return 'notification-message';
      case NotificationType.ProblemReportDeadline:
        return 'notification-deadline';
      case NotificationType.ProblemDeadlineExpired:
        return 'notification-deadline-expired';
      case NotificationType.ProblemClosedByAdmin:
        return 'notification-closed';
      case NotificationType.AuthorPenalized:
        return 'notification-penalization';
      default:
        return 'notification-other';
    }
  }

  formatTime(date: Date): string {
    const now = new Date();
    const notificationDate = new Date(date);
    const diffMs = now.getTime() - notificationDate.getTime();
    const diffMins = Math.floor(diffMs / 60000);
    const diffHours = Math.floor(diffMs / 3600000);

    if (diffMins < 1) return 'Just now';
    if (diffMins < 60) return `${diffMins}m ago`;
    if (diffHours < 24) return `${diffHours}h ago`;

    return notificationDate.toLocaleDateString();
  }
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
