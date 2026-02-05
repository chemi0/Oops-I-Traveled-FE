import { Component, EventEmitter, Input, OnInit, Output, OnChanges, SimpleChanges } from '@angular/core';
import { EncountersService } from 'src/app/feature-modules/encounters/encounters.service';
import { RestaurantService } from '../restaurant.service';
import { Facility } from 'src/app/feature-modules/tour-execution/model/facility.model';
import { AdministrationService } from 'src/app/feature-modules/administration/administration.service';
import * as L from 'leaflet';
import { Restaurant } from '../model/restaurant.model';
import { Encounter } from 'src/app/feature-modules/encounters/model/encounter';

export interface MapObjectInfo {
  id: number | undefined;
  type: 'restaurant' | 'facility' | 'encounter';
  markerIndex: number;
}

export interface EmittedWaypoint {
  object: any;
  type: 'restaurant' | 'facility' | 'encounter';
}

@Component({
  selector: 'xp-unified-map',
  templateUrl: './unified-map.component.html',
  styleUrls: ['./unified-map.component.css']
})
export class UnifiedMapComponent implements OnInit, OnChanges  {
  mapObjects: MapObjectInfo[] = [];

  @Input() width: string = '100%';
  @Input() height: string = '90%';
  @Input() unifiedHeight: string = '100%';
  @Input() mapId: string = 'map';
  @Input() mapType: 'unified' | 'unified-static' = 'unified';

  @Input() routeWaypoints: L.LatLng[] = [];
  @Input() waypointNames: string[] = [];
  @Input() waypoints: L.LatLng[] = [];
  @Input() focusWaypoint?: L.LatLng;

  @Input() currentMarkerUrl: string | undefined;

  @Input() mapCenter?: L.LatLng;
  @Input() showFilters: boolean = true;
  @Input() useAvailableFacilities: boolean = false; // Use /available endpoint instead of all facilities

  @Output() newWaypoint = new EventEmitter<L.LatLng>();
  @Output() markerClicked = new EventEmitter<any>();

  restaurants: Restaurant[] = [];
  facilities: Facility[] = [];
  encounters: Encounter[] = [];
  waypointMarkers: L.Marker[] = [];

  enableMap: boolean = false;

  selectedType: 'all' | 'restaurant' | 'facility' | 'encounter' = 'all';

  constructor(private encounterService: EncountersService,
              private restaurantService: RestaurantService,
              private facilityService: AdministrationService
  ) { }
  

  ngOnInit(): void {
    this.loadData();
  }

  ngOnChanges(changes: SimpleChanges): void {
    // Watch for changes to waypoints and update markers accordingly
    if ((changes['waypoints'] || changes['waypointNames']) && !changes['waypoints']?.firstChange) {
      console.log('Waypoints changed, updating markers');
      this.updateMarkers();
    }
    
    // Reload data when useAvailableFacilities changes
    if (changes['useAvailableFacilities'] && !changes['useAvailableFacilities']?.firstChange) {
      console.log('useAvailableFacilities changed, reloading data');
      this.loadData();
    }
  }
  
  loadData(): void {
    // Load available facilities if useAvailableFacilities is true, otherwise load all facilities
    if (this.useAvailableFacilities) {
      this.facilityService.getFacilitiesByAuthor().subscribe((facilities: Facility[]) => {
        this.facilities = facilities;
        console.log('Loaded available facilities:', this.facilities);
      });
    } else {
      this.facilityService.getFacilities().subscribe((facilities: Facility[]) => {
        this.facilities = facilities;
        console.log('Loaded all facilities:', this.facilities);
      });
    }
    
    this.restaurantService.getBestNearby(45.2671, 19.8335, 10000000000000, 1000).subscribe((restaurants: Restaurant[]) => {
      this.restaurants = restaurants;
    });
    this.encounterService.getActive().subscribe((encounters: Encounter[]) => {
      this.encounters = encounters;
    });

    setTimeout(() => {
      this.updateMarkers();
    }, 200);
  }

  updateMarkers(): void {
    this.waypointMarkers = [];
    this.mapObjects = [];
    let markerIdx = 0;

    if (this.selectedType === 'all' || this.selectedType === 'facility')
      this.facilities.forEach(facility => {
        const marker = L.marker([facility.latitude, facility.longitude], {
          icon: this.getMarkerIcon(2)
        }).bindPopup(`Facility: ${facility.name}`);
        this.waypointMarkers.push(marker);
        this.mapObjects.push({
          id: facility.id,
          type: 'facility',
          markerIndex: markerIdx++
        });
      });

    if (this.selectedType === 'all' || this.selectedType === 'restaurant')
      this.restaurants.forEach(restaurant => {
        const marker = L.marker([restaurant.latitude, restaurant.longitude], {
          icon: this.getMarkerIcon(3)
        }).bindPopup(`Restaurant: ${restaurant.name}`);
        this.waypointMarkers.push(marker);
        this.mapObjects.push({
          id: restaurant.id,
          type: 'restaurant',
          markerIndex: markerIdx++
        });
      });

    if (this.selectedType === 'all' || this.selectedType === 'encounter')
      this.encounters.forEach(encounter => {
        const marker = L.marker([encounter.latitude, encounter.longitude], {
          icon: this.getMarkerIcon(1)
        }).bindPopup(`Encounter: ${encounter.title}`);
        this.waypointMarkers.push(marker);
        this.mapObjects.push({
          id: encounter.id,
          type: 'encounter',
          markerIndex: markerIdx++
        });
      });

    this.waypoints.forEach(waypoint => {
      const marker = L.marker([waypoint.lat, waypoint.lng], {
        icon: this.getMarkerIcon(0)
      }).bindPopup(`${this.waypointNames[this.waypoints.indexOf(waypoint)] || ''}`);
      this.waypointMarkers.push(marker);
    });

    console.log('Markers updated:', this.waypointMarkers);
    this.enableMap = true;
  }

  getMarkerIcon(type: number): L.Icon {
    const colors = ['blue', 'green', 'orange', 'red'];
        const color = colors[type] || 'grey';
        
        return L.icon({
          iconUrl: `https://raw.githubusercontent.com/pointhi/leaflet-color-markers/master/img/marker-icon-2x-${color}.png`,
          shadowUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-shadow.png',
          iconSize: [25, 41],
          iconAnchor: [12, 41],
          popupAnchor: [1, -34],
          shadowSize: [41, 41]
        });
  }

  onWaypointClicked(index: number): void {
    const mapObject = this.mapObjects.find(obj => obj.markerIndex === index);
    if (mapObject) {
      console.log('Clicked on:', mapObject);
    } else {
      console.log('No map object found for marker index:', index);
    }

    if (mapObject) {
      let emittedObject: EmittedWaypoint | null = null;

      switch (mapObject.type) {
        case 'restaurant':
          const restaurant = this.restaurants.find(r => r.id === mapObject.id);
          if (restaurant) {
            emittedObject = { object: restaurant, type: 'restaurant' };
          }
          break;
        case 'facility':
          const facility = this.facilities.find(f => f.id === mapObject.id);
          if (facility) {
            emittedObject = { object: facility, type: 'facility' };
          }
          break;
        case 'encounter':
          const encounter = this.encounters.find(e => e.id === mapObject.id);
          if (encounter) {
            emittedObject = { object: encounter, type: 'encounter' };
          }
          break;
      }

      if (emittedObject) {
        this.markerClicked.emit(emittedObject);
      }
    }
  }

  onNewWaypoint(waypoint: L.LatLng): void {
    this.newWaypoint.emit(waypoint);
    console.log('New waypoint added at:', waypoint);
  }
}

