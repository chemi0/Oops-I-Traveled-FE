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

@Component({
  selector: 'xp-active-tour',
  templateUrl: './active-tour.component.html',
  styleUrls: ['./active-tour.component.css']
})
export class ActiveTourComponent implements OnInit, OnDestroy, AfterViewInit {
  tourExecution: TourExecution | null = null;
  currentLatitude: number = 0;
  currentLongitude: number = 0;
  loading: boolean = false;
  nextKeypoint: Keypoint | null = null;
  nextKeypointLatLng: L.LatLng | undefined = undefined;
  distanceToNextKeypoint: number = 0;
  routeWaypoints: L.LatLng[] = [];
  keypointReached: boolean = false;
  keypointUnlocked: boolean = false;
  unlockedKeypointSecret: string = '';
  visitedKeypointIds: number[] = [];
  
  // Map related properties
  keypointCoordinates: L.LatLng[] = [];
  keypointNames: string[] = [];
  
  get currentLocation(): L.LatLng {
    return L.latLng(this.currentLatitude || 0, this.currentLongitude || 0);
  }
  
  private statusCheckSubscription?: Subscription;
  private locationSubscription?: Subscription;
  private readonly CHECK_INTERVAL = 10000; // 10 seconds

  // Map properties
  mapType: 'default' | 'createWaypoint' | 'updateWaypoint' | 'showRoute' | 'showWaypoints' = 'createWaypoint';
  selectedLatLng: L.LatLng | undefined = undefined;
  keypointToUpdate: L.LatLng | undefined = undefined;
  mapWidth: string = '100%';
  mapHeight: string = '100%';
  currentLocationMarker: L.LatLng | undefined = undefined;

  constructor(
    private service: TourExecutionService,
    private tourService: TourService,
    private route: ActivatedRoute,
    private router: Router,
    private snackBar: MatSnackBar,
    private authService: AuthService
  ) {}

  ngOnInit(): void {
    this.service.getActiveTourExecution().subscribe({
      next: (execution) => {
        if (execution && execution.id) {
          console.log('Found existing active tour.');
          this.loadActiveTour();
        } else {
          const tourId = this.route.snapshot.params['tourId'];
          if (tourId) {
            console.log('No active tour, starting a new one.');
            this.getCurrentPositionAndStartTour(Number(tourId));
          } else {
            console.log('No active tour and no tourId in URL.');
            this.tourExecution = null;
          }
        }
      },
      error: () => {
        const tourId = this.route.snapshot.params['tourId'];
        if (tourId) {
          this.getCurrentPositionAndStartTour(Number(tourId));
        } else {
          this.tourExecution = null;
        }
      }
    });
  }

  ngOnDestroy(): void {
    this.stopStatusCheck();
    if (this.locationSubscription) {
      this.locationSubscription.unsubscribe();
    }
  }

  ngAfterViewInit(): void {
    setTimeout(() => {
      this.initializeMap();
    }, 100);
  }

  private initializeMap(): void {
    if (this.keypointCoordinates.length > 0) {
      console.log('Map initialized with keypoints.');
    } else {
      console.warn('No keypoints available for the map. Initializing with default location.');
      this.keypointCoordinates = [L.latLng(45.2396, 19.8227)];
      this.keypointNames = ['Default Location'];
    }
  }

  getCurrentPositionAndStartTour(tourId: number): void {
    this.loading = true;
    this.service.getLocation().subscribe({
      next: (location) => {
        if (location && location.latitude && location.longitude) {
          this.currentLatitude = location.latitude;
          this.currentLongitude = location.longitude;
          this.currentLocationMarker = L.latLng(location.latitude, location.longitude);
          this.startTour(tourId);
        } else {
          console.warn('No saved location found, using default location');
          this.currentLatitude = 45.2396;
          this.currentLongitude = 19.8227;
          this.currentLocationMarker = L.latLng(45.2396, 19.8227);
          this.startTour(tourId);
        }
      },
      error: (err) => {
        console.error('Failed to get position:', err);
        this.currentLatitude = 45.2396;
        this.currentLongitude = 19.8227;
        this.currentLocationMarker = L.latLng(45.2396, 19.8227);
        this.startTour(tourId);
      }
    });
  }

  startTour(tourId: number): void {
    this.service.startTour(tourId, this.currentLatitude, this.currentLongitude).subscribe({
      next: (execution) => {
        this.tourExecution = execution;
        this.loading = false;
        this.loadTourKeypoints(tourId);
        this.loadNextKeypoint();
        this.startStatusCheck();
        this.snackBar.open('Tour started successfully!', 'Close', { duration: 3000 });
      },
      error: (err) => {
        console.error('Failed to start tour:', err);
        this.snackBar.open('Failed to start tour: ' + (err.error?.error || 'Unknown error'), 'Close', { duration: 3000 });
        this.loading = false;
      }
    });
  }

  loadActiveTour(): void {
    this.loading = true;
    this.service.getActiveTourExecution().subscribe({
      next: (execution) => {
        if (execution) {
          this.tourExecution = execution;
          console.log('Tour execution loaded:', execution);
          this.loadTourKeypoints(execution.tourId);
          this.loadUserCurrentLocation();
          this.loadNextKeypoint();
          this.startStatusCheck();
        } else {
          console.log('No active tour found.');
        }
        this.loading = false;
      },
      error: (error) => {
        console.error('Error loading active tour:', error);
        this.snackBar.open('Could not load active tour.', 'Close', { duration: 3000 });
        this.loading = false;
      }
    });
  }

  private loadUserCurrentLocation(): void {
    this.service.getLocation().subscribe({
      next: (location) => {
        if (location && location.latitude && location.longitude) {
          this.currentLatitude = location.latitude;
          this.currentLongitude = location.longitude;
          this.currentLocationMarker = L.latLng(location.latitude, location.longitude);
          this.calculateDistanceToNextKeypoint();
          console.log('User location loaded:', location);
        }
      },
      error: (err) => {
        console.error('Failed to load user location:', err);
      }
    });
  }

  private loadNextKeypoint(): void {
    this.service.getNextKeypointInfo().subscribe({
      next: (keypoint) => {
        // Check if we've already visited this keypoint (tour completed)
        if (keypoint && keypoint.id && this.visitedKeypointIds.includes(keypoint.id)) {
          // We're looping back - tour is complete!
          this.nextKeypoint = null;
          this.nextKeypointLatLng = undefined;
          this.distanceToNextKeypoint = 0;
          this.routeWaypoints = [];
          this.stopStatusCheck();
          
          // Refresh tour execution to get updated percentage from backend
          this.service.getActiveTourExecution().subscribe({
            next: (execution) => {
              this.tourExecution = execution;
              this.snackBar.open('🎉 All keypoints completed! You can now complete the tour.', 'Close', { 
                duration: 5000 
              });
              console.log('Tour finished - all keypoints completed! Progress:', execution.percentageCompleted);
            }
          });
          return;
        }
        
        this.nextKeypoint = keypoint;
        
        // Reset unlock state when loading new keypoint
        this.keypointReached = false;
        this.keypointUnlocked = false;
        this.unlockedKeypointSecret = '';
        
        if (keypoint) {
          this.nextKeypointLatLng = L.latLng(keypoint.latitude, keypoint.longitude);
          this.calculateDistanceToNextKeypoint();
          console.log('Next keypoint info loaded:', keypoint);
        }
      },
      error: (error) => {
        console.error('Error loading next keypoint info:', error);
        this.nextKeypoint = null;
        this.nextKeypointLatLng = undefined;
        this.routeWaypoints = [];
      }
    });
  }

  private calculateDistanceToNextKeypoint(): void {
    if (this.nextKeypointLatLng && this.currentLatitude && this.currentLongitude) {
      const currentPos = L.latLng(this.currentLatitude, this.currentLongitude);
      this.distanceToNextKeypoint = currentPos.distanceTo(this.nextKeypointLatLng);
      
      // Update route waypoints
      this.routeWaypoints = this.computedRouteWaypoints;
    }
  }

  private loadTourKeypoints(tourId: number): void {
    console.log('Loading keypoints for tour ID:', tourId);
    this.tourService.getTourById(tourId).subscribe({
      next: (tour) => {
        if (tour && tour.keypoints) {
          this.keypointCoordinates = tour.keypoints.map(kp => L.latLng(kp.latitude, kp.longitude));
          this.keypointNames = tour.keypoints.map(kp => kp.title || 'Keypoint');
          console.log('Keypoints loaded:', this.keypointCoordinates);
          this.initializeMap();
        } else {
          console.warn('Tour or keypoints not found for tour ID:', tourId);
        }
      },
      error: (error) => {
        console.error('Error loading tour keypoints:', error);
        this.snackBar.open('Could not load tour details.', 'Close', { duration: 3000 });
      }
    });
  }

  getCurrentPosition(): void {
    this.service.getLocation().subscribe({
      next: (location) => {
        this.currentLatitude = location.latitude;
        this.currentLongitude = location.longitude;
        this.currentLocationMarker = L.latLng(location.latitude, location.longitude);
        this.calculateDistanceToNextKeypoint();
      },
      error: (err) => {
        console.error('Failed to get position:', err);
      }
    });
  }

  startStatusCheck(): void {
    this.statusCheckSubscription = interval(this.CHECK_INTERVAL).subscribe(() => {
      this.loadUserCurrentLocation();
      if (this.tourExecution) {
        this.checkKeypointReached();
        // Only refresh execution status (not keypoint) if not in unlock flow
        if (!this.keypointReached && !this.keypointUnlocked) {
          // Just update execution status, don't reload keypoint
          this.service.getActiveTourExecution().subscribe({
            next: (execution) => {
              this.tourExecution = execution;             
            }
          });
        }
      }
    });
  }

  private checkKeypointReached(): void {
    if (!this.tourExecution || !this.nextKeypoint || !this.nextKeypoint.id) {
      return;
    }

    // Don't check again if already reached or unlocked
    if (this.keypointReached || this.keypointUnlocked) {
      return;
    }

    this.service.checkTouristLocation(this.tourExecution.id, this.nextKeypoint.id).subscribe({
      next: (reached) => {
        if (reached) {
          console.log('Keypoint reached!');
          this.keypointReached = true;
          this.snackBar.open('🎉 Keypoint reached! Click "Unlock" to reveal the secret.', 'Close', { 
            duration: 5000 
          });
          // DON'T call refreshTourStatus here - wait for user to unlock
        }
      },
      error: (err) => {
        console.error('Failed to check keypoint location:', err);
      }
    });
  }

  unlockKeypoint(): void {
    if (!this.tourExecution || !this.nextKeypoint || !this.nextKeypoint.id) {
      return;
    }

    this.loading = true;
    this.service.unlockKeypoint(this.nextKeypoint.id, this.tourExecution.id).subscribe({
      next: (keypointData) => {
        console.log('Keypoint unlocked!', keypointData);
        this.keypointUnlocked = true;
        this.unlockedKeypointSecret = keypointData.secret || 'No secret available';
        
        // Track this keypoint as visited
        if (this.nextKeypoint?.id) {
          this.visitedKeypointIds.push(this.nextKeypoint.id);
        }
        
        this.loading = false;
        this.snackBar.open('✨ Secret revealed!', 'Close', { 
          duration: 3000 
        });
      },
      error: (err) => {
        console.error('Failed to unlock keypoint:', err);
        this.snackBar.open('Failed to unlock keypoint: ' + (err.error?.error || 'Unknown error'), 'Close', { 
          duration: 3000 
        });
        this.loading = false;
      }
    });
  }

  moveToNextKeypoint(): void {
    this.keypointReached = false;
    this.keypointUnlocked = false;
    this.unlockedKeypointSecret = '';
    
    // Always load next keypoint to check if tour is done
    this.loadNextKeypoint();
    
    // Also refresh execution status
    this.service.getActiveTourExecution().subscribe({
      next: (execution) => {
        this.tourExecution = execution;
      },
      error: (err) => {
        console.error('Failed to refresh after unlock:', err);
      }
    });
  }

  refreshTourStatus(): void {
    this.service.getActiveTourExecution().subscribe({
      next: (execution) => {
        this.tourExecution = execution;
        this.loadNextKeypoint();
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

    this.stopStatusCheck();
    this.loading = true;
    this.service.completeTour(this.tourExecution.id).subscribe({
      next: () => {
        this.snackBar.open('Tour completed successfully!', 'Close', { duration: 3000 });
        this.router.navigate(['/home']);
      },
      error: (err) => {
        console.error('Failed to complete tour:', err);
        this.snackBar.open('Failed to complete tour: ' + (err.error?.error || 'Unknown error'), 'Close', { duration: 3000 });
        this.loading = false;
        this.startStatusCheck();
      }
    });
  }

  abandonTour(): void {
    if (!this.tourExecution) return;

    this.stopStatusCheck();
    this.loading = true;
    this.service.abandonTour(this.tourExecution.id).subscribe({
      next: () => {
        this.snackBar.open('Tour abandoned.', 'Close', { duration: 3000 });
        this.router.navigate(['/home']);
      },
      error: (err) => {
        console.error('Failed to abandon tour:', err);
        this.snackBar.open('Failed to abandon tour: ' + (err.error?.error || 'Unknown error'), 'Close', { duration: 3000 });
        this.loading = false;
        this.startStatusCheck();
      }
    });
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

  getDistanceText(): string {
    if (this.distanceToNextKeypoint === 0) return 'N/A';
    if (this.distanceToNextKeypoint < 1000) {
      return `${Math.round(this.distanceToNextKeypoint)} m`;
    }
    return `${(this.distanceToNextKeypoint / 1000).toFixed(2)} km`;
  }

  goToTours(): void {
    this.router.navigate(['/home']);
  }

  onMapClicked(latLng: L.LatLng): void {
    this.selectedLatLng = latLng;
    this.currentLatitude = latLng.lat;
    this.currentLongitude = latLng.lng;
    this.currentLocationMarker = latLng;

    const newLocation: UserLocation = {
      id: 0,
      userId: this.authService.user$.value.id,
      latitude: latLng.lat,
      longitude: latLng.lng,
      timestamp: new Date()
    };

    this.service.addLocation(newLocation).subscribe({
      next: () => {
        this.snackBar.open('Location updated successfully!', 'Close', { duration: 2000 });
        this.calculateDistanceToNextKeypoint();
      },
      error: (err) => {
        console.error('Failed to update location:', err);
        this.snackBar.open('Could not update your location.', 'Close', { duration: 3000 });
      }
    });
  }

  get computedRouteWaypoints(): L.LatLng[] {
    const waypoints: L.LatLng[] = [];
    
    // Add current location as start point
    if (this.currentLatitude && this.currentLongitude) {
      waypoints.push(L.latLng(this.currentLatitude, this.currentLongitude));
    }
    
    // Add next keypoint as end point
    if (this.nextKeypointLatLng) {
      waypoints.push(this.nextKeypointLatLng);
    }
    
    return waypoints;
  }
}