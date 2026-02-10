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
import { EncountersService } from '../../encounters/encounters.service';
import { Encounter, ActiveEncounter } from '../../encounters/model/encounter';
import { StakeholdersService } from '../../stakeholders/stakeholders.service';
import { Profile } from '../../stakeholders/model/profile.model';
import { Tour } from '../../tour-authoring/model/tour.model';
import { MapMarker } from '../../tour-authoring/model/map-marker.model';
import { transformImageUrl } from 'src/app/shared/url-helper';

enum KeypointState {
  NOT_REACHED,
  REACHED,
  UNLOCKED
}

export interface EmittedWaypoint {
  object: any;
  type: 'restaurant' | 'facility' | 'encounter';
}

export enum FacilityCategory {
  WC = 0,
  Store = 1,
  Parking = 2,
  Restaurant = 3,
  Other = 4
}

export enum EstimatedPrice {
  Low = 0,
  Mid = 2,
  High = 3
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

  // Challenge state
  hasChallenge: boolean = false;
  challenge: Encounter | null = null;
  canActivateChallenge: boolean = false;
  challengeAlreadyActivated: boolean = false;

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

  // For tourist's active marker
  touristMarker: MapMarker;
  currentTourId: number;

  tourPlaylistId?: string;
  // For showing awarded marker
  tourMarker: MapMarker;
  showAwardAnimation: boolean = false;

  // Object seletion for info
  selectedObjectType: 'restaurant' | 'facility' | 'encounter' | null = null;
  selectedObjectData: any = null;

  // Subscriptions
  private statusCheckSubscription?: Subscription;
  private readonly CHECK_INTERVAL = 10000;

  get currentKeyPointLocation(): L.LatLng {
    if (this.nextKeypoint !== null)
      return new L.LatLng(this.nextKeypoint?.latitude, this.nextKeypoint?.longitude)
    else
      return new L.LatLng(45.2671, 19.8335)
  }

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

  get touristMarkerUrl(): string | undefined {
    return this.touristMarker?.imageUrl ? transformImageUrl(this.touristMarker.imageUrl) : undefined;
  }

  constructor(
    private service: TourExecutionService,
    private tourService: TourService,
    private stakeholdersService: StakeholdersService, // for fetching active marker
    private route: ActivatedRoute,
    private router: Router,
    private snackBar: MatSnackBar,
    private authService: AuthService,
    private encountersService: EncountersService
  ) {
  }

  ngOnInit(): void {
    this.initializeTour();

    // Load tourist active marker
    const touristId = this.authService.currentUser.id;
    this.stakeholdersService.getProfile(touristId).subscribe({
        next: (profile) => {
          if(this.stakeholdersService.isTourist(profile) && profile.activeMapMarker)
            this.touristMarker = profile.activeMapMarker;
        },
        error: (err) =>{
            const errorMessage = err.error?.message || err.message || 'Failed to load tourist marker';
            console.error('Error loading tourist marker: ' + errorMessage, 'error');
        }
    });

    // Load tour marker
    if(this.tourExecution?.tourId){
      this.tourService.getTourById(this.tourExecution?.tourId).subscribe({
        next: (tour) => {
          if(tour.mapMarker)
            this.tourMarker = tour.mapMarker; 
        }
      });
    }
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
        // load tour id for marker
        this.loadCurrentTourId();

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

          // load id for marker
          this.loadCurrentTourId();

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
          // Check for challenge
          this.checkForChallenge(keypoint.id!);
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
    console.log("COMPLETEEEEEE");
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
  goToRateTour(): void {
    if (!this.tourExecution) return;

    this.router.navigate([
      '/tour-rating',
      this.tourExecution.id
    ]);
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

          this.tourPlaylistId = tour.playlistId;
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
    if(this.isLastKeypoint){
      this.loadAwardMarker(this.currentTourId);
    }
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
      
      // Update challenge activation status based on new distance
      if (this.hasChallenge) {
        this.updateChallengeActivationStatus();
      }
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

  // Challenge methods
  private checkForChallenge(keypointId: number): void {
    console.log('Checking for challenge on keypoint:', keypointId);
    // Instead of using /exists endpoint (which has backend issues), 
    // directly try to fetch the encounter. If 404, no challenge exists.
    this.encountersService.getKeypointEncounter(keypointId).subscribe({
      next: (encounter) => {
        console.log('Challenge found:', encounter);
        this.hasChallenge = true;
        this.challenge = encounter;
        this.checkIfChallengeActivated();
        this.updateChallengeActivationStatus();
      },
      error: (err) => {
        console.log('No challenge for this keypoint (or error):', err.status);
        this.hasChallenge = false;
        this.challenge = null;
      }
    });
  }

  private checkIfChallengeActivated(): void {
    if (!this.challenge) {
      return;
    }
    
    this.encountersService.getMyActiveEncounters().subscribe({
      next: (activeEncounters) => {
        console.log('Active encounters:', activeEncounters);
        console.log('Challenge ID:', this.challenge?.id);
        this.challengeAlreadyActivated = activeEncounters.some(
          ae => ae.encounterId === this.challenge?.id
        );
        console.log('Challenge already activated:', this.challengeAlreadyActivated);
        this.updateChallengeActivationStatus();
      },
      error: (err) => {
        console.error('Error checking if challenge activated:', err);
        this.challengeAlreadyActivated = false;
      }
    });
  }

  private updateChallengeActivationStatus(): void {
    if (!this.challenge || this.challengeAlreadyActivated) {
      this.canActivateChallenge = false;
      return;
    }

    // Check distance - within 500m of keypoint
    if (this.distanceToNextKeypoint <= 500) {
      this.canActivateChallenge = true;
      // Show proximity notification
      if (this.distanceToNextKeypoint <= 100 && !this.challengeAlreadyActivated) {
        this.showChallengeProximityNotification();
      }
    } else {
      this.canActivateChallenge = false;
    }
  }

  private showChallengeProximityNotification(): void {
    this.snackBar.open(
      `🎯 Challenge "${this.challenge?.title}" is nearby! You can activate it now.`,
      'Close',
      { duration: 5000 }
    );
  }

  activateChallenge(): void {
    if (!this.challenge || !this.canActivateChallenge) {
      return;
    }

    const location = {
      latitude: this.currentLatitude,
      longitude: this.currentLongitude
    };

    this.encountersService.activateEncounter(this.challenge.id, location).subscribe({
      next: (response: any) => {
        console.log('Challenge activation response:', response);
        
        // Check if this is an instant-complete challenge (KeypointChallenge)
        if (response.isInstantComplete) {
          // Instant complete - award XP immediately
          const xpAwarded = response.xpAwarded || this.challenge?.xp || 0;
          this.showMessage(`🎉 Challenge complete! You earned ${xpAwarded} XP!`, 5000);
          
          // Hide the challenge section
          this.hasChallenge = false;
          this.challenge = null;
          this.canActivateChallenge = false;
          this.challengeAlreadyActivated = true;
        } else {
          // Regular encounter - add to active encounters
          this.challengeAlreadyActivated = true;
          this.canActivateChallenge = false;
          this.showMessage(`Challenge "${this.challenge?.title}" activated! Check Active Encounters tab.`, 5000);
          // Navigate to active encounters
          this.router.navigate(['/active-encounters']);
        }
      },
      error: (err) => {
        console.error('Error activating challenge:', err);
        const errorMsg = err.error?.message || 'Failed to activate challenge';
        this.snackBar.open(errorMsg, 'Close', { duration: 3000 });
      }
    });
  }

  private loadAwardMarker(tourId: number): void {
    this.tourService.getTourById(tourId).subscribe({
      next: (tour) => {
        if (tour?.mapMarker) {
          this.tourMarker = tour.mapMarker;
          console.log('Tour marker loaded:', this.tourMarker);
          setTimeout(() => {
            this.showAwardAnimation = true;
          }, 1000); 
        }
      },
      error: (err) => console.error('Failed to load tour marker', err)
    });
  }

  private loadCurrentTourId(): void{
    if(this.tourExecution){
      this.currentTourId = this.tourExecution.tourId; 
    }
  }

  onMarkerClicked(waypoint: EmittedWaypoint): void {
    this.selectedObjectType = waypoint.type;
    this.selectedObjectData = waypoint.object;
  }

  getFacilityCategoryName(category: number): string {
    return FacilityCategory[category] || 'Other Facility';
  }

  getEstimatedPrice(category: number): string {
    return EstimatedPrice[category] || 'Low';
  }

  closeDetails(): void {
    this.selectedObjectData = null;
    this.selectedObjectType = null;
  }
}