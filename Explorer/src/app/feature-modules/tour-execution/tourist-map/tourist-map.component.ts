import { Component, OnInit } from '@angular/core';
import { TourExecutionService } from '../tour-execution.service';
import { Facility } from '../model/facility.model';
import * as L from 'leaflet';

@Component({
  selector: 'xp-tourist-map',
  templateUrl: './tourist-map.component.html',
  styleUrls: ['./tourist-map.component.css']
})
export class TouristMapComponent implements OnInit {

  facilities: L.LatLng[] = [];
  facilityNames: string[] = [];
  showMap: boolean = false;
  mapType = 'default';

  constructor(private service: TourExecutionService) {
  }

  ngOnInit(): void {
    this.getFacilities();
  }

  getFacilities(): void {
    this.service.getFacilities().subscribe({
      next: (facilities: Facility[]) => {
        this.facilities = facilities.map(facility => L.latLng(facility.latitude, facility.longitude));
        this.facilityNames = facilities.map(facility => facility.name);
      },
      error: () => {
        console.error("Error fetching facilities for map.");
      }
    });

    setTimeout(() => {
      this.showMap = true;
      if (this.facilities.length > 0) {
        this.mapType = 'showWaypoints';
      }
    }, 500);
  }
}
