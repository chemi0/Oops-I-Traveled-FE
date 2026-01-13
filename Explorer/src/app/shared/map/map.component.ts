import { Component, AfterViewInit, Input, Output, EventEmitter, OnChanges, SimpleChanges } from '@angular/core';
import * as L from 'leaflet';
import { MapService } from './map.service';

@Component({
  selector: 'xp-map',
  templateUrl: './map.component.html',
  styleUrls: ['./map.component.css'],
})
export class MapComponent implements AfterViewInit, OnChanges {
  private map: any;

  @Input() mapType: 'default' | 'createWaypoint' | 'updateWaypoint' | 'showRoute' | 'showWaypoints' = 'default';
  @Input() waypoints: L.LatLng[] = [];
  @Input() waypointNames : string[] = [];
  @Input() waypointToUpdate?: L.LatLng;
  @Input() width: string = '700px';
  @Input() height: string = '400px';
  @Input() mapId: string = 'map';
  @Output() newWaypoint = new EventEmitter<L.LatLng>();
  @Output() markerClicked = new EventEmitter<number>();

  // To be used, for example, when a waypoint is selected form a list to focus on it on the map
  @Input() focusWaypoint?: L.LatLng;


  private routeControl: any;
  private markers: L.Marker[] = [];

  private readonly DEFAULT_CENTER: L.LatLngExpression = [45.2671, 19.8335]; // Novi Sad

  private currentMarker: L.Marker | null = null;

  constructor(private mapService: MapService) {}

  // Making map react to changes in waypoints so new waypoints get rendered
  ngOnChanges(changes: SimpleChanges): void {
    // If map type changes, recreate map
    if (changes['mapType'] && !changes['mapType'].firstChange) {
      this.map?.remove();
      this.map = null;
      this.createMapType();

      this.updateMarkers();

      if (this.mapType === 'showRoute') {
        this.updateRoute();
      }

      return;
    }

    if (!this.map) return;

    // If waypoints change, update depending on map type
    if (changes['waypoints'] || changes['waypointNames']) {
      this.updateMarkers();

      if (this.mapType === 'showRoute') {
        this.updateRoute();
      }
    }

    // Change focus
    if (
      changes['focusWaypoint'] &&
      this.focusWaypoint &&
      this.map
    ) {
      this.map.setView([this.focusWaypoint.lat, this.focusWaypoint.lng], 16); 
    }
  }

  private updateRoute(): void {
    if (this.routeControl) {
      this.map.removeControl(this.routeControl);
    }

    if (!this.waypoints || this.waypoints.length < 2) return;

    this.routeControl = L.Routing.control({
      waypoints: this.waypoints,
      plan: L.Routing.plan(this.waypoints, {
        draggableWaypoints: false,
        createMarker: (i, wp) =>
          L.marker(wp.latLng).bindPopup(this.waypointNames[i] || `Waypoint ${i + 1}`)
      }),
      lineOptions: {
        styles: [{ weight: 4, opacity: 0.6 }],
        extendToWaypoints: false,
        missingRouteTolerance: 0,
      },
      router: L.routing.mapbox('pk.eyJ1IjoidmlkZHJhIiwiYSI6ImNtaWJ2MTN0YjE4NzYybnNlbnIwMXo1dWQifQ.vDOQ2OjfIdbcvfTwohQugA', {profile: 'mapbox/walking'})
    }).addTo(this.map);
  }

  private updateMarkers(): void {
    // Remove existing markers
    this.markers.forEach(m => this.map.removeLayer(m));
    this.markers = [];

    let waypointsToRender = this.waypoints;

    // If updating a waypoint, filter out the one being updated
    if (this.mapType === 'updateWaypoint' && this.waypointToUpdate) {
      waypointsToRender = this.waypoints.filter(
        wp => !wp.equals(this.waypointToUpdate!)
      );
    }

    // Add markers
    waypointsToRender.forEach((wp, i) => {
      const marker = L.marker(wp).bindPopup(this.waypointNames[i] || '');
      
      // Emit marker index when marker is clicked OR when popup opens
      marker.on('click', () => {
        console.log('Marker clicked in map component, index:', i);
        this.markerClicked.emit(i);
      });
      
      marker.on('popupopen', () => {
        console.log('Popup opened for marker, index:', i);
        this.markerClicked.emit(i);
      });
      
      marker.addTo(this.map);
      this.markers.push(marker);
    });

    // // Optionally add the current waypoint being updated
    // if (this.mapType === 'updateWaypoint' && this.waypointToUpdate) {
    //   const mp = L.marker(this.waypointToUpdate, { riseOnHover: true }).addTo(this.map);
    //   this.currentMarker = mp;
    // }
  }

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
    this.map = L.map(this.mapId, {
      center: this.waypoints.length > 0 ? [this.waypoints[0].lat, this.waypoints[0].lng]
      : this.DEFAULT_CENTER,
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
    this.map = L.map(this.mapId, {
      center: this.waypointToUpdate
        ? [this.waypointToUpdate.lat, this.waypointToUpdate.lng]
        : this.DEFAULT_CENTER,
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
    this.map = L.map(this.mapId, {
      center: this.waypoints.length > 0
      ? [this.waypoints[0].lat, this.waypoints[0].lng]
      : this.DEFAULT_CENTER,
      zoom: 13,
    });

    L.tileLayer(
      'https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png',
      { maxZoom: 18 }
    ).addTo(this.map);
  }

  createMapType(): void {
    // create empty map, click to add waypoint
    if (this.mapType === 'createWaypoint') {
      this.initClickableMap();
      this.updateMarkers(); // Make previous markers visible while clicking
      return;
    }

    // show old waypoint, click to create new one
    if (this.mapType === 'updateWaypoint' && this.waypointToUpdate)
    {
      this.initClickableMap();
      this.map.setView([this.waypointToUpdate!.lat, this.waypointToUpdate!.lng], 14);  // center on waypoint
      this.updateMarkers(); // Make previous markers visible when updating
      const mp = new L.Marker([this.waypointToUpdate!.lat, this.waypointToUpdate!.lng], 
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
        const index = this.waypoints.indexOf(wp);
        const mp = new L.Marker([wp.lat, wp.lng], 
          { riseOnHover: true }).bindPopup(
          this.waypointNames[index]
        );
        
        // Add click event to emit marker index
        mp.on('click', () => {
          console.log('Marker clicked in showWaypoints, index:', index);
          this.markerClicked.emit(index);
        });
        
        mp.on('popupopen', () => {
          console.log('Popup opened in showWaypoints, index:', index);
          this.markerClicked.emit(index);
        });
        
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
