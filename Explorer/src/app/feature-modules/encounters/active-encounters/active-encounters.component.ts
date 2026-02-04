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
  showForm = false;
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

  async ngOnInit(): Promise<void> {
    await this.loadActiveEncounters();
    await this.loadTouristStats();
    // Subscribe to location tracker updates
    this.updateSubscription = this.locationTracker.activeEncountersUpdated.subscribe(
      async (encounters) => {
        console.log('Active encounters updated from tracker:', encounters);
        
        // Get the IDs of encounters that were completed locally
        const completedIds = Array.from(this.completedEncounterIds);
        
        // Filter out completed encounters from the tracker response
        const filteredEncounters = (encounters || []).filter(e => !completedIds.includes(e.id));
        
        // Wait for requirements to be attached before updating
        this.activeEncounters = await this.attachRequirements(filteredEncounters);
        this.currentPosition = this.locationTracker.getCurrentPosition();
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

  async loadTouristStats(): Promise<void> {
    try {
      const stats = await this.encountersService.getTouristStats().toPromise();
      this.stats = stats || null;
    } catch (err) {
      console.error('Error loading tourist stats:', err);
    }
  }

  async loadActiveEncounters(): Promise<void> {
    try {
      const encounters = await this.encountersService.getMyActiveEncounters().toPromise();
      // Wait for all requirements to be attached
      this.activeEncounters = await this.attachRequirements(encounters || []);
      
      // Start tracking if there are active encounters
      if ((encounters?.length || 0) > 0 && !this.locationTracker.isCurrentlyTracking()) {
        this.locationTracker.startTracking();
        this.isTracking = true;
        this.startLocationUpdates();
      }
    } catch (err) {
      console.error('Error loading active encounters:', err);
    }
  }

  async attachRequirements(encounters: ActiveEncounter[]): Promise<ActiveEncounter[]> {
    // Create an array of promises for all requirement loads
    const requirementPromises = encounters.map(async (encounter) => {
      try {
        const reqs = await this.encountersService.getRequirements(encounter.id).toPromise();
        encounter.requirements = reqs;
        console.log('Loaded requirements for encounter', encounter.id, reqs);
      } catch (err) {
        console.error('Error loading requirements for encounter', encounter.id, err);
      }
    });
    
    // Wait for all requirements to be loaded
    await Promise.all(requirementPromises);
    
    return encounters;
  }

  async checkRequirement(activeEncounter: ActiveEncounter, requirement: Requirement): Promise<void> {
    const originalState = requirement.isMet;
    
    // Optimistically update UI
    requirement.isMet = !requirement.isMet;
    
    try {
      await this.encountersService.completeRequirement(activeEncounter.id, requirement.id).toPromise();
      console.log(`Requirement ${requirement.id} for encounter ${activeEncounter.id} completed on server.`);
      
      // Check if all requirements are met after successful API call
      let allCompleted = true;
      activeEncounter.requirements?.forEach(req => {
        if (!req.isMet) {
          allCompleted = false;
        }
      });

      if (allCompleted) {
        await this.onEncounterCompleted(activeEncounter);
      }
    } catch (err) {
      console.error('Error completing requirement:', err);
      // Revert the optimistic update on error
      requirement.isMet = originalState;
    }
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

  private async updateTouristLocation(): Promise<void> {
    if (this.currentPosition) {
      const latitude = this.currentPosition.coords.latitude;
      const longitude = this.currentPosition.coords.longitude;
      
      const locationDto = { latitude, longitude };
      
      try {
        const encounters = await this.encountersService.updateLocation(locationDto).toPromise();
        console.log('Location updated successfully:', encounters);
        
        // Get the IDs of encounters that were completed locally
        const completedIds = Array.from(this.completedEncounterIds);
        
        // Filter out completed encounters from the server response
        const filteredEncounters = (encounters || []).filter(e => !completedIds.includes(e.id));
        
        // Wait for requirements to be attached before updating
        this.activeEncounters = await this.attachRequirements(filteredEncounters);
      } catch (err) {
        console.error('Error updating location:', err);
      }
    }
  }

  async onEncounterCompleted(activeEncounter: ActiveEncounter): Promise<void> {
    // Prevent duplicate alerts for the same encounter
    if (this.completedEncounterIds.has(activeEncounter.id)) {
      console.log('Encounter already processed as completed:', activeEncounter.id);
      return;
    }
    
    // Only process completions for encounters that are currently active in our array
    const isCurrentlyActive = this.activeEncounters.some(ae => ae.id === activeEncounter.id);
    if (!isCurrentlyActive) {
      //Ignoring completion for non-active encounter:
      return;
    }
    
    this.completedEncounterIds.add(activeEncounter.id);
    console.log('Processing encounter completion:', activeEncounter.id);
    
    const encounterName = activeEncounter.encounterTitle || 'Unknown Encounter';
    const xpEarned = activeEncounter.encounterXp || 0;
    
    alert(`🎉 Congratulations! You completed "${encounterName}" and earned ${xpEarned} XP!`);
    
    // Remove the completed encounter from the local array immediately
    this.activeEncounters = this.activeEncounters.filter(ae => ae.id !== activeEncounter.id);
    
    // Wait for stats to load before considering completion fully processed
    await this.loadTouristStats();
    
    console.log('Encounter completion processed successfully:', activeEncounter.id);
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

  async completeTreasure(activeEncounter: ActiveEncounter): Promise<void> {
    try {
      await this.encountersService.completeTreasure(activeEncounter.encounterId).toPromise();
      console.log(`Treasure completed for encounter ${activeEncounter.encounterId}`);
      await this.onEncounterCompleted(activeEncounter);
    } catch (err) {
      console.error('Error completing treasure:', err);
      alert('Error completing treasure. Please try again.');
    }
  }

  async requestNextHint(activeEncounter: ActiveEncounter): Promise<void> {
    try {
      const updatedActiveEncounter = await this.encountersService.getHint(activeEncounter.id).toPromise();
      console.log('Next hint requested successfully');
      
      if (!updatedActiveEncounter) {
        alert('🔍 All hints have been revealed! No more hints available for this encounter.');
        return;
      }
      
      // Check if any new hints were added
      const previousHintCount = activeEncounter.shownHints?.length || 0;
      const newHintCount = updatedActiveEncounter.shownHints?.length || 0;
      
      if (newHintCount > previousHintCount) {
        // Update the specific encounter in the array with the returned data
        const index = this.activeEncounters.findIndex(ae => ae.id === activeEncounter.id);
        if (index !== -1) {
          this.activeEncounters[index] = updatedActiveEncounter;
        }
      } else {
        // No new hints were added - all hints have been revealed
        alert('🔍 All hints have been revealed! No more hints available for this encounter.');
      }
    } catch (err: any) {
      console.error('Error requesting next hint:', err);
      if (err.status === 404) {
        alert('🔍 All hints have been revealed! No more hints available for this encounter.');
      } else {
        alert('Error requesting hint. Please try again.');
      }
    }
  }

  close(): void {
    this.showForm = false;
  }

  makeEncounter(): void {
    this.showForm = true;
  }
}