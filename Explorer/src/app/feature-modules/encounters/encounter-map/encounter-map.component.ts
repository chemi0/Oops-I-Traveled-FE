import { Component, OnInit } from '@angular/core';
import { EncountersService } from '../encounters.service';
import { Encounter } from '../model/encounter';
import * as L from 'leaflet';

@Component({
  selector: 'xp-encounter-map',
  templateUrl: './encounter-map.component.html',
  styleUrls: ['./encounter-map.component.css']
})
export class EncounterMapComponent implements OnInit {

  encounters: L.LatLng[] = [];
  encounterNames: string[] = [];
  showMap = false;
  mapType = 'default';

  constructor(private encountersService: EncountersService) {}

  ngOnInit(): void {
    this.getEncounters();
  }

  getEncounters(): void {
    this.encountersService.getActive().subscribe({
      next: (results: Encounter[]) => {
        this.encounters = results.map(encounter => L.latLng(encounter.latitude, encounter.longitude));
        this.encounterNames = results.map(encounter => encounter.title);
      },
      error: () => {
        console.error('Error fetching encounters for map.');
      }
    });

    setTimeout(() => {
      this.showMap = true;
      if (this.encounters.length > 0) {
        this.mapType = 'showWaypoints';
      }
    }, 500);
  }
}
