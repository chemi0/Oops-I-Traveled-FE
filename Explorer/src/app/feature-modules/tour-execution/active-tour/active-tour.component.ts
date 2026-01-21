import { Component, OnInit, OnDestroy, AfterViewInit } from '@angular/core';
import { MatSnackBar } from '@angular/material/snack-bar';
import { TourService } from '../../tour-authoring/tour-authoring.service';
import { ActivatedRoute, Router } from '@angular/router';
import { TourExecutionService } from '../tour-execution.service';
import { TourExecution } from '../model/tour-execution.model';
import { interval, Subscription } from 'rxjs';
import * as L from 'leaflet';
import { Keypoint } from '../../tour-authoring/model/keypoint.model';
import { AuthService } from '../../../infrastructure/auth/auth.service';
import { UserLocation } from '../model/userLocation.model';

enum KeypointState {
  NOT_REACHED,
  REACHED,
  UNLOCKED
}

@Component({
  selector: 'xp-active-tour',
  templateUrl: './active-tour.component.html',
  styleUrls: ['./active-tour.component.css']
})
export class ActiveTourComponent implements OnInit, OnDestroy, AfterViewInit {
  // Core state
  tourExecution: TourExecution | null = null;
  nextKeypoint: Keypoint | null = null;
  keypointState: KeypointState = KeypointState.NOT_REACHED;
  unlockedKeypointSecret: string = '';
  visitedKeypointIds: number[] = [];
  allTourKeypoints: Keypoint[] = [];
  loading: boolean = false;

  // Location state
  private readonly DEFAULT_LAT = 45.2396;
  private readonly DEFAULT_LNG = 19.8227;
  currentLatitude: number = this.DEFAULT_LAT;
  currentLongitude: number = this.DEFAULT_LNG;

  // Map state
  keypointCoordinates: L.LatLng[] = [];
  keypointNames: string[] = [];
  distanceToNextKeypoint: number = 0;
  nextKeypointLatLng: L.LatLng | undefined = undefined;
  routeWaypoints: L.LatLng[] = [];

  // Map configuration
  mapType: 'default' | 'createWaypoint' | 'updateWaypoint' | 'showRoute' | 'showWaypoints' = 'createWaypoint';
  mapWidth: string = '100%';
  mapHeight: string = '100%';
  currentLocationMarker: L.LatLng | undefined = undefined;

  // Button print logic
  isLastKeypoint: boolean = false;

  // Subscriptions
  private statusCheckSubscription?: Subscription;
  private readonly CHECK_INTERVAL = 10000;

  // Computed properties
  get currentLocation(): L.LatLng {
    return L.latLng(this.currentLatitude, this.currentLongitude);
  }

  get keypointReached(): boolean {
    return this.keypointState === KeypointState.REACHED;
  }

  get keypointUnlocked(): boolean {
    return this.keypointState === KeypointState.UNLOCKED;
  }

  constructor(
    private service: TourExecutionService,
    private tourService: TourService,
    private route: ActivatedRoute,
    private router: Router,
    private snackBar: MatSnackBar,
    private authService: AuthService
  ) { }

  ngOnInit(): void {
    this.initializeTour();
  }

  ngAfterViewInit(): void {
    setTimeout(() => {
      this.initializeMap();
    }, 100);
  }

  ngOnDestroy(): void {
    this.stopStatusCheck();
  }

  private initializeTour(): void {
    this.service.getActiveTourExecution().subscribe({
      next: (execution) => {
        if (execution?.id) {
          this.loadActiveTour();
        } else {
          this.startNewTour();
        }
      },
      error: () => this.startNewTour()
    });
  }

  private startNewTour(): void {
    const tourId = this.route.snapshot.params['tourId'];
    if (tourId) {
      this.loadLocationAndStartTour(Number(tourId));
    }
  }

  private loadLocationAndStartTour(tourId: number): void {
    this.loading = true;
    this.service.getLocation().subscribe({
      next: (location) => {
        this.updateLocation(
          location?.latitude || this.DEFAULT_LAT,
          location?.longitude || this.DEFAULT_LNG
        );
        this.startTour(tourId);
      },
      error: () => {
        this.updateLocation(this.DEFAULT_LAT, this.DEFAULT_LNG);
        this.startTour(tourId);
      }
    });
  }

  private startTour(tourId: number): void {
    this.service.startTour(tourId, this.currentLatitude, this.currentLongitude).subscribe({
      next: (execution) => {
        this.tourExecution = execution;
        this.loading = false;
        this.loadTourKeypoints(tourId);
        this.loadNextKeypoint();
        this.startStatusCheck();
        this.showMessage('Tour started successfully!');
      },
      error: (err) => {
        this.showError('Failed to start tour', err);
        this.loading = false;
      }
    });
  }

  private loadActiveTour(): void {
    this.loading = true;
    this.service.getActiveTourExecution().subscribe({
      next: (execution) => {
        if (execution) {
          this.tourExecution = execution;
          this.loadTourKeypoints(execution.tourId);
          this.loadCurrentLocation();
          this.loadNextKeypoint();
          this.startStatusCheck();
        }
        this.loading = false;
      },
      error: (error) => {
        this.showError('Could not load active tour', error);
        this.loading = false;
      }
    });
  }

  private loadCurrentLocation(): void {
    this.service.getLocation().subscribe({
      next: (location) => {
        if (location?.latitude && location?.longitude) {
          this.updateLocation(location.latitude, location.longitude);
          this.calculateDistance();
        }
      },
      error: (err) => console.error('Failed to load location:', err)
    });
  }

  private loadNextKeypoint(): void {
    this.service.getNextKeypointInfo().subscribe({
      next: (keypoint) => {
        if (keypoint?.id && this.visitedKeypointIds.includes(keypoint.id)) {
          this.handleTourCompletion();
          return;
        }

        this.nextKeypoint = keypoint;
        this.resetKeypointState();
        this.checkIfLastKeypoint();

        if (keypoint) {
          this.nextKeypointLatLng = L.latLng(keypoint.latitude, keypoint.longitude);
          this.calculateDistance();
        }
      },
      error: (error) => {
        console.error('Error loading next keypoint:', error);
        this.nextKeypoint = null;
        this.nextKeypointLatLng = undefined;
        this.routeWaypoints = [];
      }
    });
  }

  private handleTourCompletion(): void {
    this.nextKeypoint = null;
    this.nextKeypointLatLng = undefined;
    this.distanceToNextKeypoint = 0;
    this.routeWaypoints = [];
    this.stopStatusCheck();

    this.service.getActiveTourExecution().subscribe({
      next: (execution) => {
        this.tourExecution = execution;
        this.showMessage('All keypoints completed! You can now complete the tour.', 5000);
      }
    });
  }

  private loadTourKeypoints(tourId: number): void {
    this.tourService.getTourById(tourId).subscribe({
      next: (tour) => {
        if (tour?.keypoints) {
          this.keypointCoordinates = tour.keypoints.map(kp =>
            L.latLng(kp.latitude, kp.longitude)
          );
          this.keypointNames = tour.keypoints.map(kp => kp.title || 'Keypoint');
          this.allTourKeypoints = [...tour.keypoints].sort((a, b) => (a.sequenceNumber || 0) - (b.sequenceNumber || 0));
          this.checkIfLastKeypoint();
          console.log('Keypoints loaded:', this.keypointCoordinates);
          this.initializeMap();
        }
      },
      error: (error) => {
        console.error('Error loading keypoints:', error);
        this.showError('Could not load tour details');
      }
    });
  }

  private initializeMap(): void {
    if (this.keypointCoordinates.length === 0) {
      this.keypointCoordinates = [L.latLng(this.DEFAULT_LAT, this.DEFAULT_LNG)];
      this.keypointNames = ['Default Location'];
    }
  }

  private startStatusCheck(): void {
    this.statusCheckSubscription = interval(this.CHECK_INTERVAL).subscribe(() => {
      this.loadCurrentLocation();
      if (this.shouldCheckKeypoint()) {
        this.checkKeypointReached();
      }
      if (!this.keypointReached && !this.keypointUnlocked) {
        this.refreshExecutionStatus();
      }
    });
  }

  private shouldCheckKeypoint(): boolean {
    return !!(
      this.tourExecution &&
      this.nextKeypoint?.id &&
      this.keypointState === KeypointState.NOT_REACHED
    );
  }

  private checkKeypointReached(): void {
    if (!this.tourExecution || !this.nextKeypoint?.id) return;

    this.service.checkTouristLocation(this.tourExecution.id, this.nextKeypoint.id).subscribe({
      next: (reached) => {
        if (reached) {
          this.keypointState = KeypointState.REACHED;
          this.showMessage('Keypoint reached! Click "Unlock" to reveal the secret.', 5000);
        }
      },
      error: (err) => console.error('Failed to check keypoint location:', err)
    });
  }

  unlockKeypoint(): void {
    if (!this.tourExecution || !this.nextKeypoint?.id) return;

    this.loading = true;
    this.service.unlockKeypoint(this.nextKeypoint.id, this.tourExecution.id).subscribe({
      next: (keypointData) => {
        this.keypointState = KeypointState.UNLOCKED;
        this.unlockedKeypointSecret = keypointData.secret || 'No secret available';

        if (this.nextKeypoint?.id) {
          this.visitedKeypointIds.push(this.nextKeypoint.id);
        }

        this.loading = false;
        console.log(this.isLastKeypoint)
        this.showMessage('Secret revealed!');
      },
      error: (err) => {
        this.showError('Failed to unlock keypoint', err);
        this.loading = false;
      }
    });
  }

  moveToNextKeypoint(): void {
    this.resetKeypointState();
    this.loadNextKeypoint();
    this.refreshExecutionStatus();
  }

  private resetKeypointState(): void {
    this.keypointState = KeypointState.NOT_REACHED;
    this.unlockedKeypointSecret = '';
  }

  private refreshExecutionStatus(): void {
    this.service.getActiveTourExecution().subscribe({
      next: (execution) => {
        this.tourExecution = execution;
      },
      error: (err) => console.error('Failed to refresh status:', err)
    });
  }

  refreshTourStatus(): void {
    this.service.getActiveTourExecution().subscribe({
      next: (execution) => {
        this.tourExecution = execution;
        this.loadNextKeypoint();
      },
      error: (err) => console.error('Failed to refresh tour status:', err)
    });
  }

  completeTour(): void {
    if (!this.tourExecution) return;

    this.stopStatusCheck();
    this.loading = true;
    this.service.completeTour(this.tourExecution.id).subscribe({
      next: () => {
        this.showMessage('Tour completed successfully!');
        this.router.navigate(['/home']);
      },
      error: (err) => {
        this.router.navigate(['/home']);
      }
    });
  }

  abandonTour(): void {
    if (!this.tourExecution) return;

    const confirmed = confirm('Are you sure you want to abandon this tour? All progress will be lost.');

    if (confirmed) {
      this.stopStatusCheck();
      this.loading = true;
      this.service.abandonTour(this.tourExecution.id).subscribe({
        next: () => {
          this.showMessage('Tour abandoned.');
          this.router.navigate(['/home']);
        },
        error: (err) => {
          this.showError('Failed to abandon tour', err);
          this.loading = false;
          this.startStatusCheck();
        }
      });
    }
  }
  getCurrentPosition(): void {
    this.loadCurrentLocation();
  }

  onMapClicked(latLng: L.LatLng): void {
    this.updateLocation(latLng.lat, latLng.lng);

    const newLocation: UserLocation = {
      id: 0,
      userId: this.authService.user$.value.id,
      latitude: latLng.lat,
      longitude: latLng.lng,
      timestamp: new Date()
    };

    this.service.addLocation(newLocation).subscribe({
      next: () => {
        this.showMessage('Location updated successfully!', 2000);
        this.calculateDistance();
      },
      error: (err) => {
        console.error('Failed to update location:', err);
        this.showMessage('Could not update your location.');
      }
    });
  }

  private checkIfLastKeypoint(): void {
    if (this.nextKeypoint && this.allTourKeypoints.length > 0) {
      const lastKeypoint = this.allTourKeypoints[this.allTourKeypoints.length - 1];
      this.isLastKeypoint = this.nextKeypoint.id === lastKeypoint.id;
    } else {
      this.isLastKeypoint = false;
    }
  }

  // Helper methods
  private updateLocation(lat: number, lng: number): void {
    this.currentLatitude = lat;
    this.currentLongitude = lng;
    this.currentLocationMarker = L.latLng(lat, lng);
  }

  private calculateDistance(): void {
    if (this.nextKeypointLatLng && this.currentLatitude && this.currentLongitude) {
      const currentPos = L.latLng(this.currentLatitude, this.currentLongitude);
      this.distanceToNextKeypoint = currentPos.distanceTo(this.nextKeypointLatLng);

      // Update route waypoints
      this.routeWaypoints = [currentPos, this.nextKeypointLatLng];
    }
  }

  private stopStatusCheck(): void {
    this.statusCheckSubscription?.unsubscribe();
  }

  private showMessage(message: string, duration: number = 3000): void {
    this.snackBar.open(message, 'Close', { duration });
  }

  private showError(message: string, err?: any): void {
    const errorMsg = err?.error?.error || 'Unknown error';
    this.snackBar.open(`${message}: ${errorMsg}`, 'Close', { duration: 3000 });
  }

  // View helper methods
  getCompletedPercentage(): number {
    if (this.nextKeypoint)
      return this.tourExecution?.percentageCompleted || 0;
    else
      return 100; // After reaching all keypoints, the tour automatically completes
  }

  getStatusText(): string {
    if (!this.tourExecution) return 'No Tour';
    const statusMap: Record<number, string> = {
      0: 'In Progress',
      1: 'Completed',
      2: 'Abandoned'
    };
    return statusMap[this.tourExecution.status] || 'Unknown';
  }

  getDistanceText(): string {
    if (this.distanceToNextKeypoint === 0) return 'N/A';
    if (this.distanceToNextKeypoint < 1000) {
      return `${Math.round(this.distanceToNextKeypoint)} m`;
    }
    return `${(this.distanceToNextKeypoint / 1000).toFixed(2)} km`;
  }

  goToTours(): void {
    this.router.navigate(['/available-tours']);
  }
}