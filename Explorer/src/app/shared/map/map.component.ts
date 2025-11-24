import { Component, AfterViewInit, Input, Output, EventEmitter } from '@angular/core';
import * as L from 'leaflet';
import { MapService } from './map.service';

@Component({
  selector: 'xp-map',
  templateUrl: './map.component.html',
  styleUrls: ['./map.component.css'],
})
export class MapComponent implements AfterViewInit {
  private map: any;

  @Input() mapType: 'default' | 'createWaypoint' | 'updateWaypoint' | 'showRoute' | 'showWaypoints' = 'default';
  @Input() waypoints: L.LatLng[] = [L.latLng(45.246362, 19.852179), L.latLng(45.264149, 19.830094)];
  @Input() waypointNames : string[] = [];
  @Input() waypointToUpdate: L.LatLng = L.latLng(45.246362, 19.852179);
  @Input() width: string = '700px';
  @Input() height: string = '400px';
  @Output() newWaypoint = new EventEmitter<L.LatLng>();

  private currentMarker: L.Marker | null = null;

  constructor(private mapService: MapService) {}
  
  setRoute(waypoints: L.LatLng[]): void {
    const routeControl = L.Routing.control({
      waypoints: waypoints,
      plan: L.Routing.plan(waypoints, { draggableWaypoints: false, 
        createMarker: (i, wp) => {
        return L.marker(wp.latLng, {
          riseOnHover: true
        }).bindPopup(this.waypointNames[i] || `Waypoint ${i + 1}`);},
      }),
      lineOptions: {
        addWaypoints: false,
        styles: [{ color: 'red', opacity: 0.6, weight: 4 }],
        extendToWaypoints: false,
        missingRouteTolerance: 0,
      },
      // do NOT touch
      router: L.routing.mapbox('pk.eyJ1IjoidmlkZHJhIiwiYSI6ImNtaWJ2MTN0YjE4NzYybnNlbnIwMXo1dWQifQ.vDOQ2OjfIdbcvfTwohQugA', {profile: 'mapbox/walking'})
    }).addTo(this.map);


    routeControl.on('routesfound', function(e) {
      var routes = e.routes;
      var summary = routes[0].summary;
    });

    routeControl.getContainer()?.setAttribute('style', 
      'background-color: lightgray; padding: 6px; border-radius: 4px; font-size: 9px; width: 260px;');
  }

  // not sure where this is used for now
  search(address: string): void {
    this.mapService.search(address).subscribe({
      next: (result) => {
        L.marker([result[0].lat, result[0].lon])
          .addTo(this.map)
          .bindPopup(`Pozdrav iz ${address}.`)
          .openPopup();
      },
      error: () => {},
    });
  }

  registerOnClick(): void {
    this.map.on('click', (e: any) => {
      const coord = e.latlng;
      const lat = coord.lat;
      const lng = coord.lng;
      this.mapService.reverseSearch(lat, lng).subscribe();

      if (this.currentMarker !== null) {
        this.map.removeLayer(this.currentMarker);
      }
      const mp = new L.Marker([lat, lng]).addTo(this.map);
      this.currentMarker = mp;

      // when new waypoint is created, emit event to parent component
      this.newWaypoint.emit(mp.getLatLng());
    });
  }

  private initMap(): void {
    this.map = L.map('map', {
      center: [this.waypoints[0].lat, this.waypoints[0].lng],
      zoom: 13,
    });

    const tiles = L.tileLayer(
      'https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png',
      {
        maxZoom: 18,
        minZoom: 3,
        attribution:
          '&copy; <a href="http://www.openstreetmap.org/copyright">OpenStreetMap</a>',
      }
    );
    tiles.addTo(this.map);
  }

  private initClickableMap(): void {
    this.map = L.map('map', {
      center: [this.waypointToUpdate.lat, this.waypointToUpdate.lng],
      zoom: 14,
    });

    const tiles = L.tileLayer(
      'https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png',
      {
        maxZoom: 19,
        minZoom: 3,
        attribution:
          '&copy; <a href="http://www.openstreetmap.org/copyright">OpenStreetMap</a>',
      }
    );
    tiles.addTo(this.map);
    this.registerOnClick();
  }

  private initMapWithRoute(): void {
    this.map = L.map('map', {
      center: [this.waypoints[0].lat, this.waypoints[0].lng],
      zoom: 13,
    });

    const tiles = L.tileLayer(
      'https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png',
      {
        maxZoom: 18,
        minZoom: 3,
        attribution:
          '&copy; <a href="http://www.openstreetmap.org/copyright">OpenStreetMap</a>',
      }
    );
    tiles.addTo(this.map);
    this.setRoute(this.waypoints);
  }

  createMapType(): void {
    // create empty map, click to add waypoint
    if (this.mapType === 'createWaypoint') {
      this.initClickableMap();
      return;
    }

    // show old waypoint, click to create new one
    if (this.mapType === 'updateWaypoint')
    {
      this.initClickableMap();
      const mp = new L.Marker([this.waypointToUpdate.lat, this.waypointToUpdate.lng], 
        { riseOnHover: true}).addTo(this.map);
      this.currentMarker = mp;
      return;
    }

    // map with route between waypoints
    if (this.mapType === 'showRoute') {
      this.initMapWithRoute();
      return;
    }

    // map showing waypoints, non-clickable
    if (this.mapType === 'showWaypoints') {
      this.initMap();
      for (let wp of this.waypoints) {
        const mp = new L.Marker([wp.lat, wp.lng], 
          { riseOnHover: true }).bindPopup(
          this.waypointNames[this.waypoints.indexOf(wp)]
        );
        mp.addTo(this.map);
      }
      return;
    }

    // default
    this.initMap();
  }

  ngAfterViewInit(): void {
    let DefaultIcon = L.icon({
      iconUrl: 'https://unpkg.com/leaflet@1.6.0/dist/images/marker-icon.png',
      iconSize: [25, 41],
      iconAnchor: [12, 41],
      popupAnchor: [1, -34],
      shadowSize: [41, 41]
    });

    L.Marker.prototype.options.icon = DefaultIcon;

    this.createMapType();
  }
}
