import { Component, OnInit } from '@angular/core';
import { TourExecutionService } from '../tour-execution.service';
import { AuthService } from 'src/app/infrastructure/auth/auth.service';
import { UserLocation } from '../model/userLocation.model';
import * as L from 'leaflet';

@Component({
    selector: 'xp-tourist-location',
    templateUrl: './tourist-location.component.html',
    styleUrls: ['./tourist-location.component.css']
})
export class TouristLocationComponent implements OnInit {

    constructor(private service: TourExecutionService, private authService: AuthService) { }

    ngOnInit(): void {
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
                console.log("Location added successfully");
            },
            error: (err) => {
                console.error("Error adding location", err);
            }
        });
    }
}
