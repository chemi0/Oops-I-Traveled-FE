import { Component, EventEmitter, Input, OnChanges, Output, AfterViewInit } from '@angular/core';
import { FormControl, FormGroup, Validators } from '@angular/forms';
import { Facility } from '../model/facility.model';
import { AdministrationService } from '../administration.service';
import * as L from 'leaflet';

@Component({
  selector: 'xp-facility-form',
  templateUrl: './facility-form.component.html',
  styleUrls: ['./facility-form.component.css']
})
export class FacilityFormComponent implements OnChanges, AfterViewInit {

  @Output() facilityUpdated = new EventEmitter<null>();
  @Input() facility: Facility | undefined;
  @Input() shouldEdit: boolean = false;

  private map: L.Map;
  private marker: L.Marker | null = null;

  categories = [
    { value: 0, label: 'WC' },
    { value: 1, label: 'Restaurant' },
    { value: 2, label: 'Parking' },
    { value: 3, label: 'Other' }
  ];

  priceEstimates = [
    { value: 0, label: '$' },
    { value: 1, label: '$$' },
    { value: 2, label: '$$$' },
  ];

  constructor(private service: AdministrationService) {
  }

  ngAfterViewInit(): void {
    this.initMap();
  }

  ngOnChanges(): void {
    this.facilityForm.reset();
    if(this.shouldEdit && this.facility) {
      this.facilityForm.patchValue(this.facility);
      if (this.map) {
        this.updateMapMarker(this.facility.latitude, this.facility.longitude);
      }
    } else {
      if (this.map) {
        this.map.setView([45.2396, 19.8227], 13);
        if (this.marker) {
          this.map.removeLayer(this.marker);
          this.marker = null;
        }
      }
    }
  }

  private initMap(): void {
    const defaultLat = this.shouldEdit && this.facility ? this.facility.latitude : 45.2396;
    const defaultLng = this.shouldEdit && this.facility ? this.facility.longitude : 19.8227;

    this.map = L.map('map').setView([defaultLat, defaultLng], 13);

    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
      maxZoom: 19,
      attribution: '© OpenStreetMap contributors'
    }).addTo(this.map);

    if (this.shouldEdit && this.facility) {
      this.addMarker(this.facility.latitude, this.facility.longitude);
    }

    this.map.on('click', (e: L.LeafletMouseEvent) => {
      const { lat, lng } = e.latlng;
      this.updateMapMarker(lat, lng);
      this.facilityForm.patchValue({
        latitude: lat,
        longitude: lng
      });
    });

    setTimeout(() => {
      this.map.invalidateSize();
    }, 100);
  }

  private addMarker(lat: number, lng: number): void {
    const icon = L.icon({
      iconUrl: 'https://raw.githubusercontent.com/pointhi/leaflet-color-markers/master/img/marker-icon-2x-red.png',
      shadowUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-shadow.png',
      iconSize: [25, 41],
      iconAnchor: [12, 41],
      popupAnchor: [1, -34],
      shadowSize: [41, 41]
    });

    this.marker = L.marker([lat, lng], { icon }).addTo(this.map);
  }

  private updateMapMarker(lat: number, lng: number): void {
    if (this.marker) {
      this.map.removeLayer(this.marker);
    }
    this.addMarker(lat, lng);
    this.map.setView([lat, lng], this.map.getZoom());
  }

  facilityForm = new FormGroup({
    name: new FormControl('', [Validators.required]),
    latitude: new FormControl(0, [Validators.required]),
    longitude: new FormControl(0, [Validators.required]),
    category: new FormControl(3, [Validators.required]),
    estimatedPrice: new FormControl(0, [Validators.required])
  });

  addFacility(): void {
    const facility: Facility = {
      name: this.facilityForm.value.name || "",
      latitude: this.facilityForm.value.latitude || 0,
      longitude: this.facilityForm.value.longitude || 0,
      category: this.facilityForm.value.category || 3,
      estimatedPrice: this.facilityForm.value.estimatedPrice || 0
    };
    this.service.addFacility(facility).subscribe({
      next: () => { this.facilityUpdated.emit() }
    });
  }

  updateFacility(): void {
    if (!this.facility) return;
    
    const facility: Facility = {
      name: this.facilityForm.value.name || "",
      latitude: this.facilityForm.value.latitude || 0,
      longitude: this.facilityForm.value.longitude || 0,
      category: this.facilityForm.value.category || 3,
      estimatedPrice: this.facilityForm.value.estimatedPrice || 0
    };
    facility.id = this.facility.id;
    this.service.updateFacility(facility).subscribe({
      next: () => { this.facilityUpdated.emit();}
    });
  }
}