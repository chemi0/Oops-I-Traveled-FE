import { Component, OnInit } from '@angular/core';
import { TourExecutionService } from '../tour-execution.service';
import { AuthService } from 'src/app/infrastructure/auth/auth.service';
import { UserLocation } from '../model/userLocation.model';
import * as L from 'leaflet';
import { timeout } from 'rxjs';

@Component({
    selector: 'xp-tourist-location',
    templateUrl: './tourist-location.component.html',
    styleUrls: ['./tourist-location.component.css']
})
export class TouristLocationComponent implements OnInit {

    mapType: 'default' | 'createWaypoint' | 'updateWaypoint' | 'showRoute' | 'showWaypoints' = 'updateWaypoint';
    waypointToUpdate: L.LatLng= L.latLng(45., 20); 

    showMap: boolean = false;

    constructor(private service: TourExecutionService, private authService: AuthService) { }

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
            }
        });
    }

    addLocation(latLng: L.LatLng): void {
        const location: UserLocation = {
            id: 0,
            userId: this.authService.currentUser.id,
            latitude: latLng.lat,
            longitude: latLng.lng,
            timestamp: new Date()
        };

        this.service.addLocation(location).subscribe({
            next: () => {
                console.log("Location added successfully",location);
            },
            error: (err) => {
                console.error("Error adding location", err);
            }
        });
    }
}
