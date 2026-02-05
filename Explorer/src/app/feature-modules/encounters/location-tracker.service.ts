import { Injectable, OnDestroy } from '@angular/core';
import { interval, Subscription, Subject } from 'rxjs';
import { switchMap } from 'rxjs/operators';
import { EncountersService } from './encounters.service';
import { ActiveEncounter, LocationDto } from './model/encounter';
import { TourExecutionService } from '../tour-execution/tour-execution.service';

@Injectable({
  providedIn: 'root'
})
export class LocationTrackerService implements OnDestroy {
  private trackingSubscription?: Subscription;
  private isTracking = false;
  private currentPosition?: GeolocationPosition;
  private previousActiveEncounters: ActiveEncounter[] = [];
  
  // Observable that emits updated active encounters
  public activeEncountersUpdated = new Subject<ActiveEncounter[]>();
  
  // Observable that emits when an encounter is completed
  public encounterCompleted = new Subject<ActiveEncounter>();

  constructor(private encountersService: EncountersService,
              private tourLocationService: TourExecutionService
  ) {}

  startTracking(): void {
    if (this.isTracking) {
      return;
    }

    this.isTracking = true;

    // Get initial position
    this.updateCurrentPosition();

    // Send location update every 10 seconds
    this.trackingSubscription = interval(10000)
      .pipe(
        switchMap(() => {
          return new Promise<LocationDto>((resolve, reject) => {
            if (navigator.geolocation) {
              navigator.geolocation.getCurrentPosition(
                (position) => {
                  this.currentPosition = position;
                  const location: LocationDto = {
                    latitude: position.coords.latitude,
                    longitude: position.coords.longitude
                  };
                  resolve(location);
                },
                (error) => {
                  console.error('Error getting current location:', error);
                  let lat: number = 45.2671;
                  let lon: number = 19.8335;
                  this.tourLocationService.getLocation().subscribe({
                    next: (loc) => {
                      lat = loc.latitude;
                      lon = loc.longitude;

                      const location: LocationDto = {
                        latitude: lat,
                        longitude: lon
                      };
                      resolve(location);
                    },
                    error: () => {
                      console.error('Error fetching last known location, using default fallback.');
                    }
                  });
                }
              );
            } else {
              reject(new Error('Geolocation not supported'));
            }
          });
        }),
        switchMap((location: LocationDto) => {
          return this.encountersService.updateLocation(location);
        })
      )
      .subscribe({
        next: (activeEncounters: ActiveEncounter[] | null) => {
          if (activeEncounters === null || activeEncounters === undefined) {
            return;
          }

          this.activeEncountersUpdated.next(activeEncounters);
          
          // Check if any encounters were just completed
          this.checkForCompletions(activeEncounters);
        },
        error: (error) => {
          console.error('Error updating location:', error);
        }
      });
  }

  stopTracking(): void {
    this.isTracking = false;
    
    if (this.trackingSubscription) {
      this.trackingSubscription.unsubscribe();
      this.trackingSubscription = undefined;
    }
  }

  getCurrentPosition(): GeolocationPosition | undefined {
    return this.currentPosition;
  }

  private updateCurrentPosition(): void {
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        (position) => {
          this.currentPosition = position;
          console.log('Initial position obtained:', position.coords);
        },
        (error) => {
          console.error('Error getting initial position:', error);
        }
      );
    }
  }

  private checkForCompletions(activeEncounters: ActiveEncounter[]): void {
    // Check for encounters that were removed from the active list (completed)
    // But ignore location encounters - they should only complete manually via button
    this.previousActiveEncounters.forEach(prevEncounter => {
      const stillActive = activeEncounters.find(ae => ae.id === prevEncounter.id);
      if (!stillActive && prevEncounter.encounterType !== 'Location') {
        // Non-Location encounter was removed from active list - it completed!
        console.log('Non-Location encounter completed and removed from active list:', prevEncounter);
        this.encounterCompleted.next(prevEncounter);
      } else if (!stillActive && prevEncounter.encounterType === 'Location') {
        // Location encounter was removed by backend - add it back to active list
        console.log('Location encounter removed by backend, keeping it active:', prevEncounter);
        activeEncounters.push(prevEncounter);
      }
    });

    // Check for encounters that just reached their threshold (immediate completion)
    // Only apply this to Social encounters, not Location encounters
    activeEncounters.forEach(ae => {
      if (ae.encounterType === 'Social' &&
          ae.requiredPeopleCount !== undefined && 
          ae.currentPeopleInRange !== undefined &&
          ae.currentPeopleInRange >= ae.requiredPeopleCount) {
        
        // Only emit if this wasn't already at threshold in previous update
        const prevEncounter = this.previousActiveEncounters.find(prev => prev.id === ae.id);
        if (!prevEncounter || 
            (prevEncounter.currentPeopleInRange || 0) < (prevEncounter.requiredPeopleCount || 0)) {
          console.log('Social encounter just reached completion threshold:', ae);
          this.encounterCompleted.next(ae);
        }
      }
    });

    // Update previous encounters for next check
    this.previousActiveEncounters = JSON.parse(JSON.stringify(activeEncounters));
  }

  isCurrentlyTracking(): boolean {
    return this.isTracking;
  }

  ngOnDestroy(): void {
    this.stopTracking();
  }
}
