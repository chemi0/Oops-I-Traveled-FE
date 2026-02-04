import { Component, EventEmitter, Input, OnChanges, Output, AfterViewInit } from '@angular/core';
import { FormControl, FormGroup, Validators } from '@angular/forms';
import { Facility } from '../model/facility.model';
import { AdministrationService } from '../administration.service';
import { TourService } from '../../tour-authoring/tour-authoring.service';
import * as L from 'leaflet';

@Component({
  selector: 'xp-facility-form',
  templateUrl: './facility-form.component.html',
  styleUrls: ['./facility-form.component.css']
})
export class FacilityFormComponent implements OnChanges, AfterViewInit {

  @Output() facilityUpdated = new EventEmitter<null>();
  @Output() facilityCreated = new EventEmitter<Facility>();
  @Output() formClosed = new EventEmitter<void>();
  @Input() facility: Facility | undefined;
  @Input() shouldEdit: boolean = false;
  @Input() isLocalPlace: boolean = false;

  private map: L.Map;
  private marker: L.Marker | null = null;

  categories = [
    { value: 0, label: 'WC' },
    { value: 1, label: 'Restaurant' },
    { value: 2, label: 'Parking' },
    { value: 3, label: 'Store' },
    { value: 4, label: 'Other' }
  ];

  // Author can only choose Restaurant or Store
  authorCategories = [
    { value: 1, label: 'Restaurant' },
    { value: 3, label: 'Store' }
  ];

  priceEstimates = [
    { value: 0, label: '$' },
    { value: 1, label: '$$' },
    { value: 2, label: '$$$' }
  ];

  get availableCategories() {
    return this.isLocalPlace ? this.authorCategories : this.categories;
  }

  constructor(
    private service: AdministrationService,
    private tourService: TourService
  ) {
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
    category: new FormControl(1, [Validators.required]),
    estimatedPrice: new FormControl()
  });

  addFacility(): void {
    const facility: Facility = {
      name: this.facilityForm.value.name || "",
      latitude: this.facilityForm.value.latitude || 0,
      longitude: this.facilityForm.value.longitude || 0,
      category: this.facilityForm.value.category || 1,
      isLocalPlace: this.isLocalPlace,
      estimatedPrice: this.facilityForm.value.estimatedPrice
    };
    
    if (this.isLocalPlace) {
      this.tourService.createLocalPlace(facility).subscribe({
        next: (created) => { 
          this.facilityCreated.emit(created);
        }
      });
    } else {
      this.service.addFacility(facility).subscribe({
        next: () => { this.facilityUpdated.emit() }
      });
    }
  }

  updateFacility(): void {
    if (!this.facility) return;
    
    const facility: Facility = {
      name: this.facilityForm.value.name || "",
      latitude: this.facilityForm.value.latitude || 0,
      longitude: this.facilityForm.value.longitude || 0,
      category: this.facilityForm.value.category || 1,
      isLocalPlace: this.isLocalPlace,
      estimatedPrice: this.facilityForm.value.estimatedPrice
    };
    facility.id = this.facility.id;
    
    if (this.isLocalPlace) {
      this.tourService.updateLocalPlace(facility.id!, facility).subscribe({
        next: () => { 
          this.facilityUpdated.emit();
        }
      });
    } else {
      this.service.updateFacility(facility).subscribe({
        next: () => { this.facilityUpdated.emit();}
      });
    }
  }

  closeForm(): void {
    this.formClosed.emit();
  }
}