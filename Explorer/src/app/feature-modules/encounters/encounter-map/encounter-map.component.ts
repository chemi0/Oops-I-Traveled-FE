import { Component, OnInit, OnDestroy } from '@angular/core';
import { EncountersService } from '../encounters.service';
import { Encounter, LocationDto, ActiveEncounter } from '../model/encounter';
import { LocationTrackerService } from '../location-tracker.service';
import * as L from 'leaflet';
import { MatDialog } from '@angular/material/dialog';
import { Subscription, timestamp } from 'rxjs';
import { TourExecutionService } from '../../tour-execution/tour-execution.service';

@Component({
  selector: 'xp-encounter-map',
  templateUrl: './encounter-map.component.html',
  styleUrls: ['./encounter-map.component.css']
})
export class EncounterMapComponent implements OnInit, OnDestroy {

  encounters: Encounter[] = [];
  waypoints: L.LatLng[] = [];
  encounterNames: string[] = [];
  showMap = false;
  mapType = 'default';
  selectedEncounter?: Encounter;
  currentLocation?: GeolocationPosition;
  canActivate = false;
  isAlreadyActivated = false;
  activeEncounters: ActiveEncounter[] = [];
  private completionSubscription?: Subscription;
  private refreshInterval?: any;

  constructor(
    private encountersService: EncountersService,
    private locationTracker: LocationTrackerService,
    private dialog: MatDialog,
    private tourLocationService: TourExecutionService
  ) {}

  ngOnInit(): void {
    this.getEncounters();
    this.getActiveEncounters();
    this.getCurrentLocation();
    
    this.completionSubscription = this.locationTracker.encounterCompleted.subscribe(() => {
      this.selectedEncounter = undefined;
      this.getEncounters();
      this.getActiveEncounters();
    });
    
    this.refreshInterval = setInterval(() => {
      this.getEncounters();
      this.getActiveEncounters();
    }, 15000);
  }

  getEncounters(): void {
    this.encountersService.getActive().subscribe({
      next: (results: Encounter[]) => {
        this.encounters = results;
        this.waypoints = results.map(encounter => L.latLng(encounter.latitude, encounter.longitude));
        this.encounterNames = results.map(encounter => encounter.title);
        
        setTimeout(() => {
          this.showMap = true;
          if (this.waypoints.length > 0) {
            this.mapType = 'showWaypoints';
          }
        }, 200);
      },
      error: (err) => {
        console.error('Error fetching encounters for map:', err);
        this.showMap = true;
        this.mapType = 'default';
      }
    });
  }

  getActiveEncounters(): void {
    this.encountersService.getMyActiveEncounters().subscribe({
      next: (results: ActiveEncounter[]) => {
        this.activeEncounters = results;
        if (this.selectedEncounter) {
          this.checkIfAlreadyActivated();
        }
      },
      error: (err) => {
        console.error('Error fetching active encounters:', err);
        this.activeEncounters = [];
      }
    });
  }

  getCurrentLocation(): void {
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        (position) => {
          this.currentLocation = position;
          this.tourLocationService.addLocation({
            id: 0,
            userId: 0,
            latitude: position.coords.latitude,
            longitude: position.coords.longitude,
            timestamp: new Date()
          })
          if (this.selectedEncounter) {
            this.checkIfCanActivate();
          }
        },
        (error) => {
          console.error('Error getting current location:', error);
          alert('Please enable location access in your browser to activate encounters. Using fallback location.');
          let lat: number = 45.2671;
          let lon: number = 19.8335;
          this.tourLocationService.getLocation().subscribe({
            next: (loc) => {
              lat = loc.latitude;
              lon = loc.longitude;
              this.currentLocation = {
                coords: {
                  latitude: lat,
                  longitude: lon,
                  accuracy: 0,
                  altitude: null,
                  altitudeAccuracy: null,
                  heading: null,
                  speed: null
                },
                timestamp: Date.now()
              } as GeolocationPosition;
              if (this.selectedEncounter) {
                this.checkIfCanActivate();
              }
            },
            error: () => {
              console.error('Error fetching last known location, using default fallback.');
            }
          });
        }
      );
    } else {
      console.error('Geolocation not supported');
      this.currentLocation = {
        coords: {
          latitude: 45.2671,
          longitude: 19.8335,
          accuracy: 0,
          altitude: null,
          altitudeAccuracy: null,
          heading: null,
          speed: null
        },
        timestamp: Date.now()
      } as GeolocationPosition;
    }
  }

  onMarkerClick(index: number): void {
    this.selectedEncounter = this.encounters[index];
    console.log('Selected Encounter:', this.selectedEncounter);
    this.checkIfAlreadyActivated();
    this.checkIfCanActivate();
  }

  private checkIfCanActivate(): void {
    if (!this.selectedEncounter || !this.currentLocation) {
      this.canActivate = false;
      return;
    }
    
    console.log("Current Location:", this.currentLocation.coords);
    const distance = this.calculateDistance(
      this.currentLocation.coords.latitude,
      this.currentLocation.coords.longitude,
      this.selectedEncounter.latitude,
      this.selectedEncounter.longitude
    );

    const requiredRange = this.selectedEncounter.range || 999999999999999;
    this.canActivate = distance <= requiredRange;
  }

  checkIfAlreadyActivated(): void {
    if (!this.selectedEncounter) {
      this.isAlreadyActivated = false;
      return;
    }

    this.isAlreadyActivated = this.activeEncounters.some(
      activeEncounter => activeEncounter.encounterId === this.selectedEncounter!.id
    );
  }

  private calculateDistance(lat1: number, lon1: number, lat2: number, lon2: number): number {
    const R = 6371000; // Earth's radius in meters
    const φ1 = lat1 * Math.PI / 180;
    const φ2 = lat2 * Math.PI / 180;
    const Δφ = (lat2 - lat1) * Math.PI / 180;
    const Δλ = (lon2 - lon1) * Math.PI / 180;

    const a = Math.sin(Δφ / 2) * Math.sin(Δφ / 2) +
              Math.cos(φ1) * Math.cos(φ2) *
              Math.sin(Δλ / 2) * Math.sin(Δλ / 2);
    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));

    return R * c;
  }

  activateEncounter(): void {
    if (!this.selectedEncounter || !this.currentLocation || !this.canActivate) {
      return;
    }

    const location: LocationDto = {
      latitude: this.currentLocation.coords.latitude,
      longitude: this.currentLocation.coords.longitude
    };

    this.encountersService.activateEncounter(this.selectedEncounter.id, location).subscribe({
      next: (activeEncounter) => {
        if (activeEncounter.currentPeopleInRange !== undefined && 
            activeEncounter.requiredPeopleCount !== undefined &&
            activeEncounter.currentPeopleInRange >= activeEncounter.requiredPeopleCount) {
          const xp = activeEncounter.encounterXp || this.selectedEncounter!.xp || 0;
          if (activeEncounter.encounterType === 'Social')
            alert(`🎉 Congratulations! You completed "${this.selectedEncounter!.title}" and earned ${xp} XP!`);
          this.selectedEncounter = undefined;
          return;
        }
        
        alert(`Encounter "${this.selectedEncounter!.title}" activated! XP: ${this.selectedEncounter!.xp}`);
        
        if (!this.locationTracker.isCurrentlyTracking()) {
          this.locationTracker.startTracking();
        }
        
        this.selectedEncounter = undefined;
      },
      error: (err) => {
        console.error('Error activating encounter:', err);
        console.error('Error details:', err.error);
        let errorMsg = 'Failed to activate encounter.';
        if (err.error?.details) {
          errorMsg += ' Details: ' + err.error.details;
        } else if (err.error?.message) {
          errorMsg += ' ' + err.error.message;
        } else if (err.message) {
          errorMsg += ' ' + err.message;
        }
        alert(errorMsg);
      }
    });
  }

  closeDetails(): void {
    this.selectedEncounter = undefined;
  }

  ngOnDestroy(): void {
    this.completionSubscription?.unsubscribe();
    if (this.refreshInterval) {
      clearInterval(this.refreshInterval);
    }
  }
}
