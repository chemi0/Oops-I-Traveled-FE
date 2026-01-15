import { Component, OnInit, OnDestroy } from '@angular/core';
import { EncountersService } from '../encounters.service';
import { LocationTrackerService } from '../location-tracker.service';
import { ActiveEncounter, Requirement } from '../model/encounter';
import { Subscription } from 'rxjs';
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
  private completedEncounterIds = new Set<number>();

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
  }

  ngOnDestroy(): void {
    this.updateSubscription?.unsubscribe();
    this.completionSubscription?.unsubscribe();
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
      next: (encounters) => {
        this.activeEncounters = this.attachRequirements(encounters || []);
        
        // Start tracking if there are active encounters
        if (encounters.length > 0 && !this.locationTracker.isCurrentlyTracking()) {
          this.locationTracker.startTracking();
          this.isTracking = true;
        }
      },
      error: (err) => {
        console.error('Error loading active encounters:', err);
      }
    });
  }

  attachRequirements(encounters: ActiveEncounter[]): ActiveEncounter[] {
    encounters.forEach(encounter => {
          this.encountersService.getRequirements(encounter.id).subscribe({
            next: (reqs) => {
              encounter.requirements = reqs;
              console.log('Loaded requirements for encounter', encounter.id, reqs);
            }
          });
        });
    return encounters;
  }

  checkRequirement(activeEncounter: ActiveEncounter, requirement: Requirement): void {
    if (requirement.isMet) {
      requirement.isMet = false;
    } else {
      requirement.isMet = true;
    }
    this.encountersService.completeRequirement(activeEncounter.id, requirement.id).subscribe({
      next: () => {
        console.log(`Requirement ${requirement.id} for encounter ${activeEncounter.id} completed on server.`);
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
      }
    });
  }

  startTracking(): void {
    this.locationTracker.startTracking();
    this.isTracking = true;
  }

  stopTracking(): void {
    this.locationTracker.stopTracking();
    this.isTracking = false;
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
    
    if (activeEncounter.requiredPeopleCount !== undefined && activeEncounter.requiredPeopleCount !== null) {
      const progress = this.getProgressPercentage(activeEncounter);
      if (progress >= 100) {
        return '#4caf50'; // Green - ready to complete
      }
      return '#ff9800'; // Orange - in progress
    }
    
    return '#2196f3'; // Blue - active
  }
}
