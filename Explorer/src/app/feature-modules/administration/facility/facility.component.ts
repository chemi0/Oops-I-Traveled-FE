import { Component, OnInit, AfterViewInit } from '@angular/core';
import { AdministrationService } from '../administration.service';
import { Facility } from '../model/facility.model';
import { PagedResults } from 'src/app/shared/model/paged-results.model';
import * as L from 'leaflet';
import 'leaflet-routing-machine';

@Component({
  selector: 'xp-facility',
  templateUrl: './facility.component.html',
  styleUrls: ['./facility.component.css']
})
export class FacilityComponent implements OnInit, AfterViewInit {

  facilities: Facility[] = [];
  selectedFacility: Facility | undefined;
  shouldRenderFacilityForm: boolean = false;
  shouldEdit: boolean = false;
  private map: L.Map;
  private markers: L.Marker[] = [];
  private routingControl: L.Routing.Control | null = null;
  
  constructor(private service: AdministrationService) { }

  ngOnInit(): void {
    this.getFacilities();
  }

  ngAfterViewInit(): void {
    this.initMap();
  }

  private initMap(): void {
    this.map = L.map('facilityMap').setView([45.2396, 19.8227], 13);

    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
      maxZoom: 19,
      attribution: '© OpenStreetMap contributors'
    }).addTo(this.map);

    setTimeout(() => {
      this.map.invalidateSize();
    }, 100);
  }

  private updateMapMarkers(): void {
    if (!this.map) return;

    this.markers.forEach(marker => this.map.removeLayer(marker));
    this.markers = [];

    this.facilities.forEach(facility => {
      const icon = this.getMarkerIcon(facility.category);
      const marker = L.marker([facility.latitude, facility.longitude], { icon })
        .bindPopup(`<b>${facility.name}</b><br>${this.getCategoryName(facility.category)}`)
        .addTo(this.map);
      
      marker.on('click', () => {
        this.onEditClicked(facility);
      });

      this.markers.push(marker);
    });

    if (this.facilities.length > 0) {
      const group = L.featureGroup(this.markers);
      this.map.fitBounds(group.getBounds().pad(0.1));
    }
  }

  private getMarkerIcon(category: number): L.Icon {
    const colors = ['blue', 'green', 'orange', 'violet', 'red'];
    const color = colors[category] || 'grey';
    
    return L.icon({
      iconUrl: `https://raw.githubusercontent.com/pointhi/leaflet-color-markers/master/img/marker-icon-2x-${color}.png`,
      shadowUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-shadow.png',
      iconSize: [25, 41],
      iconAnchor: [12, 41],
      popupAnchor: [1, -34],
      shadowSize: [41, 41]
    });
  }
  
  deleteFacility(id: number): void {
    this.service.deleteFacility(id).subscribe({
      next: () => {
        this.getFacilities();
      }
    })
  }

  getFacilities(): void {
    this.service.getFacilities().subscribe({
      next: (result: PagedResults<Facility>) => {
        this.facilities = result.results;
        this.updateMapMarkers();
      }
    })
  }

  onEditClicked(facility: Facility): void {
    this.selectedFacility = facility;
    this.shouldRenderFacilityForm = true;
    this.shouldEdit = true;
  }

  onAddClicked(): void {
    this.shouldEdit = false;
    this.shouldRenderFacilityForm = true;
    this.selectedFacility = undefined;
  }

  getCategoryName(category: number): string {
    const categories = ['WC', 'Restaurant', 'Parking', 'Store', 'Other'];
    return categories[category] || 'Unknown';
  }

  getPriceEstimateName(estimate: number | undefined): string {
    if (estimate === undefined) return 'N/A';
    const estimates = ['$', '$$', '$$$'];
    return estimates[estimate] || 'Unknown';
  }

  showRouteBetweenFacilities(facilityA: Facility, facilityB: Facility): void {
    if (this.routingControl) {
      this.map.removeControl(this.routingControl);
    }

    this.routingControl = L.Routing.control({
      waypoints: [
        L.latLng(facilityA.latitude, facilityA.longitude),
        L.latLng(facilityB.latitude, facilityB.longitude)
      ],
      routeWhileDragging: true,
      showAlternatives: false,
      addWaypoints: false,
      fitSelectedRoutes: true,
      lineOptions: {
        styles: [{ color: '#6FA1EC', weight: 4 }],
        extendToWaypoints: true,
        missingRouteTolerance: 0
      }
    }).addTo(this.map);
  }

  clearRoute(): void {
    if (this.routingControl) {
      this.map.removeControl(this.routingControl);
      this.routingControl = null;
    }
  }
}