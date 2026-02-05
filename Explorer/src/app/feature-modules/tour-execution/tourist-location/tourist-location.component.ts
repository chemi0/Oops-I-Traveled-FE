import { Component, OnInit } from '@angular/core';
import { TourExecutionService } from '../tour-execution.service';
import { AuthService } from 'src/app/infrastructure/auth/auth.service';
import { UserLocation } from '../model/userLocation.model';
import * as L from 'leaflet';
import { timeout } from 'rxjs';
import { Profile } from '../../stakeholders/model/profile.model';
import { StakeholdersService } from '../../stakeholders/stakeholders.service';
import { MapMarker } from '../../tour-authoring/model/map-marker.model';

@Component({
    selector: 'xp-tourist-location',
    templateUrl: './tourist-location.component.html',
    styleUrls: ['./tourist-location.component.css']
})
export class TouristLocationComponent implements OnInit {

    mapType: 'default' | 'createWaypoint' | 'updateWaypoint' | 'showRoute' | 'showWaypoints' = 'updateWaypoint';
    waypointToUpdate: L.LatLng = L.latLng(45., 20);

    showMap: boolean = false;

    selectedLocation: L.LatLng | null = null;

    // For showing tourist's active marker
    touristMarker: MapMarker;

    constructor(
        private service: TourExecutionService, 
        private stakeholdersService: StakeholdersService, // to get user to get their active marker
        private authService: AuthService)
    {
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
        })
    }

    ngOnInit(): void {
        

        this.service.getLocation().subscribe({
            next: (location) => {
                setTimeout(() => {
                    console.log("Location fetched successfully", location);
                    this.waypointToUpdate = L.latLng(location.latitude, location.longitude);
                    this.showMap = true;
                }, 1000);
            },
            error: (err) => {
                console.error("Error fetching location", err);
                this.showMap = true;
            }
        });
    }

    onMapClick(latLng: L.LatLng): void {
        this.selectedLocation = latLng;
    }

    saveLocation(): void {
        if (!this.selectedLocation) return;

        const location: UserLocation = {
            id: 0,
            userId: this.authService.currentUser.id,
            latitude: this.selectedLocation.lat,
            longitude: this.selectedLocation.lng,
            timestamp: new Date()
        };

        this.service.addLocation(location).subscribe({
            next: () => {
                console.log("Location added successfully", location);
                alert("Location saved successfully!");
            },
            error: (err) => {
                console.error("Error adding location", err);
                alert("Error saving location.");
            }
        });
    }
}
