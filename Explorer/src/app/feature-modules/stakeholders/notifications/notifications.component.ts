import { Component, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { StakeholdersService } from '../stakeholders.service';

export interface Notification {
  id: number;
  userId: number;
  message: string;
  linkId?: number;
  type: NotificationType;
  timestamp: Date;
  isRead: boolean;
}

export enum NotificationType {
  ProblemReportMessage = 0,
  ProblemReportDeadline = 1,
  ProblemDeadlineExpired = 2,
  ProblemClosedByAdmin = 3,
  AuthorPenalized = 4,
  Other = 5
}

@Component({
  selector: 'xp-notifications',
  templateUrl: './notifications.component.html',
  styleUrls: ['./notifications.component.css']
})
export class NotificationsComponent implements OnInit {
  notifications: Notification[] = [];
  unreadCount: number = 0;

  constructor(
    private service: StakeholdersService,
    private router: Router
  ) {}

  ngOnInit(): void {
    this.loadNotifications();
  }

  loadNotifications(): void {
    this.service.getNotifications().subscribe({
      next: (result: any) => {
        this.notifications = result.results || result;
        this.unreadCount = this.notifications.filter(n => !n.isRead).length;
        console.log('✅ Notifications loaded:', this.notifications.length);
      },
      error: (error: any) => {
        console.error('❌ Error loading notifications:', error);
      }
    });
  }

  markAsRead(notification: Notification): void {
    if (!notification.isRead) {
      this.service.markNotificationAsRead(notification.id).subscribe({
        next: () => {
          notification.isRead = true;
          this.unreadCount--;
        },
        error: (error: any) => {
          console.error('❌ Error marking notification as read:', error);
        }
      });
    }
  }

  openNotification(notification: Notification): void {
    this.markAsRead(notification);
    
    if (notification.linkId) {
      this.router.navigate(['/problem-details', notification.linkId]);
    }
  }

  deleteNotification(notification: Notification, event: Event): void {
    event.stopPropagation();
    
    if (confirm('Are you sure you want to delete this notification?')) {
      this.service.deleteNotification(notification.id).subscribe({
        next: () => {
          this.notifications = this.notifications.filter(n => n.id !== notification.id);
          if (!notification.isRead) {
            this.unreadCount--;
          }
        },
        error: (error: any) => {
          
        }
      });
    }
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

  formatDate(date: Date): string {
    const now = new Date();
    const notificationDate = new Date(date);
    const diffMs = now.getTime() - notificationDate.getTime();
    const diffMins = Math.floor(diffMs / 60000);
    const diffHours = Math.floor(diffMs / 3600000);
    const diffDays = Math.floor(diffMs / 86400000);

    if (diffMins < 1) return 'Just now';
    if (diffMins < 60) return `${diffMins} min ago`;
    if (diffHours < 24) return `${diffHours} hour${diffHours > 1 ? 's' : ''} ago`;
    if (diffDays < 7) return `${diffDays} day${diffDays > 1 ? 's' : ''} ago`;
    
    return notificationDate.toLocaleDateString();
  }
}
