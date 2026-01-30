import { Component, OnInit, OnDestroy } from '@angular/core';
import { EncountersService } from '../encounters.service';
import { LocationTrackerService } from '../location-tracker.service';
import { ActiveEncounter, Requirement } from '../model/encounter';
import { Subscription, interval } from 'rxjs';
import { takeWhile } from 'rxjs/operators';
import { TouristStats } from '../model/touristStats';

@Component({
  selector: 'xp-active-encounters',
  templateUrl: './active-encounters.component.html',
  styleUrls: ['./active-encounters.component.css']
})
export class ActiveEncountersComponent implements OnInit, OnDestroy {
  activeEncounters: ActiveEncounter[] = [];
  isTracking = false;
  private updateSubscription?: Subscription;
  private completionSubscription?: Subscription;
  private locationUpdateSubscription?: Subscription;
  private completedEncounterIds = new Set<number>();
  currentPosition?: GeolocationPosition;

  stats: TouristStats | null = null;

  constructor(
    private encountersService: EncountersService,
    private locationTracker: LocationTrackerService
  ) {}

  ngOnInit(): void {
    this.loadActiveEncounters();
    this.loadTouristStats();
    // Subscribe to location tracker updates
    this.updateSubscription = this.locationTracker.activeEncountersUpdated.subscribe(
      (encounters) => {
        this.activeEncounters = encounters;
        this.currentPosition = this.locationTracker.getCurrentPosition();
        console.log('Active encounters updated from tracker:', encounters);
      }
    );

    // Subscribe to encounter completions
    this.completionSubscription = this.locationTracker.encounterCompleted.subscribe(
      (encounter) => {
        this.onEncounterCompleted(encounter);
      }
    );

    this.isTracking = this.locationTracker.isCurrentlyTracking();
    this.currentPosition = this.locationTracker.getCurrentPosition();
    
    // Start location updates if tracking is active
    if (this.isTracking) {
      this.startLocationUpdates();
    }
  }

  ngOnDestroy(): void {
    this.updateSubscription?.unsubscribe();
    this.completionSubscription?.unsubscribe();
    this.locationUpdateSubscription?.unsubscribe();
  }

  loadTouristStats(): void {
    this.encountersService.getTouristStats().subscribe({
      next: (stats) => {
        this.stats = stats;
      }
    });
  }

  loadActiveEncounters(): void {
    this.encountersService.getMyActiveEncounters().subscribe({
      next: async (encounters) => {
        // Wait for all requirements to be attached
        this.activeEncounters = await this.attachRequirements(encounters || []);
        
        // Start tracking if there are active encounters
        if (encounters.length > 0 && !this.locationTracker.isCurrentlyTracking()) {
          this.locationTracker.startTracking();
          this.isTracking = true;
          this.startLocationUpdates();
        }
      },
      error: (err) => {
        console.error('Error loading active encounters:', err);
      }
    });
  }

  async attachRequirements(encounters: ActiveEncounter[]): Promise<ActiveEncounter[]> {
    // Create an array of promises for all requirement loads
    const requirementPromises = encounters.map(encounter => {
      return new Promise<void>((resolve, reject) => {
        this.encountersService.getRequirements(encounter.id).subscribe({
          next: (reqs) => {
            encounter.requirements = reqs;
            console.log('Loaded requirements for encounter', encounter.id, reqs);
            resolve();
          },
          error: (err) => {
            console.error('Error loading requirements for encounter', encounter.id, err);
            reject(err);
          }
        });
      });
    });
    
    // Wait for all requirements to be loaded
    try {
      await Promise.all(requirementPromises);
    } catch (err) {
      console.error('Error loading some requirements:', err);
    }
    
    return encounters;
  }

  checkRequirement(activeEncounter: ActiveEncounter, requirement: Requirement): void {
    const originalState = requirement.isMet;
    
    // Optimistically update UI
    requirement.isMet = !requirement.isMet;
    
    this.encountersService.completeRequirement(activeEncounter.id, requirement.id).subscribe({
      next: () => {
        console.log(`Requirement ${requirement.id} for encounter ${activeEncounter.id} completed on server.`);
        
        // Check if all requirements are met after successful API call
        let allCompleted = true;
        activeEncounter.requirements?.forEach(req => {
          if (!req.isMet) {
            allCompleted = false;
          }
        });

        if (allCompleted) {
          this.onEncounterCompleted(activeEncounter);
        }
      },
      error: (err) => {
        console.error('Error completing requirement:', err);
        // Revert the optimistic update on error
        requirement.isMet = originalState;
      }
    });
  }

  startTracking(): void {
    this.locationTracker.startTracking();
    this.isTracking = true;
    this.startLocationUpdates();
  }

  stopTracking(): void {
    this.locationTracker.stopTracking();
    this.isTracking = false;
    this.stopLocationUpdates();
  }

  private startLocationUpdates(): void {
    // Update location every 10 seconds
    this.locationUpdateSubscription = interval(10000)
      .pipe(takeWhile(() => this.isTracking))
      .subscribe(() => {
        this.updateTouristLocation();
      });
  }

  private stopLocationUpdates(): void {
    this.locationUpdateSubscription?.unsubscribe();
  }

  private updateTouristLocation(): void {
    if (this.currentPosition) {
      const latitude = this.currentPosition.coords.latitude;
      const longitude = this.currentPosition.coords.longitude;
      
      const locationDto = { latitude, longitude };
      
      this.encountersService.updateLocation(locationDto).subscribe({
        next: async (encounters: ActiveEncounter[]) => {
          console.log('Location updated successfully:', encounters);
          // Wait for requirements to be attached before updating
          this.activeEncounters = await this.attachRequirements(encounters || []);
        },
        error: (err: any) => {
          console.error('Error updating location:', err);
        }
      });
    }
  }

  private onEncounterCompleted(activeEncounter: ActiveEncounter): void {
    // Prevent duplicate alerts for the same encounter
    if (this.completedEncounterIds.has(activeEncounter.id)) {
      return;
    }
    
    this.completedEncounterIds.add(activeEncounter.id);
    
    const encounterName = activeEncounter.encounterTitle || 'Unknown Encounter';
    const xpEarned = activeEncounter.encounterXp || 0;
    
    alert(`🎉 Congratulations! You completed "${encounterName}" and earned ${xpEarned} XP!`);
    this.loadTouristStats();
    
    // Reload active encounters to remove completed one
    setTimeout(() => {
      this.loadActiveEncounters();
      this.completedEncounterIds.delete(activeEncounter.id);
    }, 1000);
  }

  getProgressPercentage(activeEncounter: ActiveEncounter): number {
    if (!activeEncounter.requiredPeopleCount) {
      return 0;
    }
    
    const current = activeEncounter.currentPeopleInRange || 0;
    const required = activeEncounter.requiredPeopleCount;
    return Math.min(100, (current / required) * 100);
  }

  getStatusColor(activeEncounter: ActiveEncounter): string {
    if (!activeEncounter.isWithinRange) {
      return '#f44336'; // Red - out of range
    }
    
    if (activeEncounter.encounterType === 'Location' && activeEncounter.treasureFound) {
      return '#4caf50'; // Green - treasure found, ready to complete
    }
    
    if (activeEncounter.requiredPeopleCount !== undefined && activeEncounter.requiredPeopleCount !== null) {
      const progress = this.getProgressPercentage(activeEncounter);
      if (progress >= 100) {
        return '#4caf50'; // Green - ready to complete
      }
      return '#ff9800'; // Orange - in progress
    }
    
    return '#2196f3'; // Blue - active
  }

  completeTreasure(activeEncounter: ActiveEncounter): void {
    this.encountersService.completeTreasure(activeEncounter.encounterId).subscribe({
      next: () => {
        console.log(`Treasure completed for encounter ${activeEncounter.encounterId}`);
        this.onEncounterCompleted(activeEncounter);
      },
      error: (err: any) => {
        console.error('Error completing treasure:', err);
        alert('Error completing treasure. Please try again.');
      }
    });
  }

  requestNextHint(activeEncounter: ActiveEncounter): void {
    this.encountersService.getHint(activeEncounter.encounterId).subscribe({
      next: () => {
        console.log('Next hint requested successfully');
        // Reload active encounters to get the updated hints from the DTO
        // The loadActiveEncounters method will wait for all data to load
        this.loadActiveEncounters();
      },
      error: (err: any) => {
        console.error('Error requesting next hint:', err);
        alert('No more hints available or error occurred.');
      }
    });
  }
}