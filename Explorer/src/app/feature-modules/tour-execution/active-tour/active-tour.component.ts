import { Component, OnInit, OnDestroy } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { TourExecutionService } from '../tour-execution.service';
import { TourExecution } from '../model/tour-execution.model';
import { interval, Subscription } from 'rxjs';

@Component({
  selector: 'xp-active-tour',
  templateUrl: './active-tour.component.html',
  styleUrls: ['./active-tour.component.css']
})
export class ActiveTourComponent implements OnInit, OnDestroy {
  tourExecution: TourExecution | null = null;
  currentLatitude: number = 0;
  currentLongitude: number = 0;
  loading: boolean = false;
  
  private statusCheckSubscription?: Subscription;
  private readonly CHECK_INTERVAL = 10000; // 10 seconds

  constructor(
    private service: TourExecutionService,
    private route: ActivatedRoute,
    private router: Router
  ) {}

  ngOnInit(): void {
    const tourId = this.route.snapshot.params['tourId'];
    if (tourId) {
      this.getCurrentPositionAndStartTour(Number(tourId));
    } else {
      this.loadActiveTour();
    }
  }

  ngOnDestroy(): void {
    this.stopStatusCheck();
  }

  getCurrentPositionAndStartTour(tourId: number): void {
    this.loading = true;
    // Get position from position simulator first
    this.service.getLocation().subscribe({
      next: (location) => {
        if (location && location.latitude && location.longitude) {
          this.currentLatitude = location.latitude;
          this.currentLongitude = location.longitude;
          this.startTour(tourId);
        } else {
          // Fallback to default location if no location set
          console.warn('No saved location found, using default location');
          this.currentLatitude = 45.2396;  // Default: Novi Sad
          this.currentLongitude = 19.8227;
          this.startTour(tourId);
        }
      },
      error: (err) => {
        console.error('Failed to get position:', err);
        // Use default location on error
        this.currentLatitude = 45.2396;  // Default: Novi Sad
        this.currentLongitude = 19.8227;
        this.startTour(tourId);
      }
    });
  }

  startTour(tourId: number): void {
    this.service.startTour(tourId, this.currentLatitude, this.currentLongitude).subscribe({
      next: (execution) => {
        this.tourExecution = execution;
        this.loading = false;
        this.startStatusCheck();
        alert('Tour started successfully!');
      },
      error: (err) => {
        console.error('Failed to start tour:', err);
        alert('Failed to start tour: ' + (err.error?.error || 'Unknown error'));
        this.loading = false;
      }
    });
  }

  loadActiveTour(): void {
    this.loading = true;
    this.service.getActiveTourExecution().subscribe({
      next: (execution) => {
        this.tourExecution = execution;
        this.loading = false;
        this.getCurrentPosition();
        this.startStatusCheck();
      },
      error: (err) => {
        console.error('No active tour found:', err);
        this.loading = false;
        // Don't redirect, just show the "no active tour" message
      }
    });
  }

  getCurrentPosition(): void {
    this.service.getLocation().subscribe({
      next: (location) => {
        this.currentLatitude = location.latitude;
        this.currentLongitude = location.longitude;
      },
      error: (err) => {
        console.error('Failed to get position:', err);
      }
    });
  }

  startStatusCheck(): void {
    // Periodically update current position and refresh tour status
    this.statusCheckSubscription = interval(this.CHECK_INTERVAL).subscribe(() => {
      this.getCurrentPosition();
      if (this.tourExecution) {
        this.refreshTourStatus();
      }
    });
  }

  refreshTourStatus(): void {
    // Refresh the active tour to get updated percentage
    this.service.getActiveTourExecution().subscribe({
      next: (execution) => {
        this.tourExecution = execution;
      },
      error: (err) => {
        console.error('Failed to refresh tour status:', err);
      }
    });
  }

  stopStatusCheck(): void {
    if (this.statusCheckSubscription) {
      this.statusCheckSubscription.unsubscribe();
    }
  }

  completeTour(): void {
    if (!this.tourExecution) return;

    if (confirm('Are you sure you want to complete this tour?')) {
      this.stopStatusCheck();
      this.loading = true;
      this.service.completeTour(this.tourExecution.id).subscribe({
        next: () => {
          alert('Tour completed successfully!');
          this.router.navigate(['/home']);
        },
        error: (err) => {
          console.error('Failed to complete tour:', err);
          alert('Failed to complete tour: ' + (err.error?.error || 'Unknown error'));
          this.loading = false;
          this.startStatusCheck(); // Resume checking
        }
      });
    }
  }

  abandonTour(): void {
    if (!this.tourExecution) return;

    if (confirm('Are you sure you want to abandon this tour? Your progress will be lost.')) {
      this.stopStatusCheck();
      this.loading = true;
      this.service.abandonTour(this.tourExecution.id).subscribe({
        next: () => {
          alert('Tour abandoned.');
          this.router.navigate(['/home']);
        },
        error: (err) => {
          console.error('Failed to abandon tour:', err);
          alert('Failed to abandon tour: ' + (err.error?.error || 'Unknown error'));
          this.loading = false;
          this.startStatusCheck(); // Resume checking
        }
      });
    }
  }

  getCompletedPercentage(): number {
    return this.tourExecution?.percentageCompleted || 0;
  }

  getStatusText(): string {
    if (!this.tourExecution) return 'No Tour';
    switch (this.tourExecution.status) {
      case 0: return 'In Progress';
      case 1: return 'Completed';
      case 2: return 'Abandoned';
      default: return 'Unknown';
    }
  }

  goToTours(): void {
    this.router.navigate(['/available-tours']);
  }
}
