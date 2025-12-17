import { Component, EventEmitter, Input, OnChanges, Output, OnInit } from '@angular/core';
import { FormControl, FormGroup, Validators } from '@angular/forms';
import { Monument } from '../model/monument.model';
import { AdministrationService } from '../administration.service';
import * as L from 'leaflet';

@Component({
  selector: 'xp-monument-form',
  templateUrl: './monument-form.component.html',
  styleUrls: ['./monument-form.component.css']
})
export class MonumentFormComponent implements OnChanges, OnInit {

  @Output() monumentUpdated = new EventEmitter<null>();
  @Input() monument: Monument | null = null;
  @Input() shouldEdit: boolean = false;

  mapType: 'createWaypoint' | 'updateWaypoint' = 'createWaypoint';
  waypointToUpdate?: L.LatLng;
  showMap: boolean = false;
  currentYear: number = new Date().getFullYear();
  waypointSelected: boolean = false;

  statusOptions = [
    { value: 'Active', label: 'Active' },
    { value: 'Inactive', label: 'Inactive' }
  ];

  constructor(private service: AdministrationService) {
  }

  ngOnChanges(): void {
    this.resetFormState();
  }

  ngOnInit(): void {
    this.resetFormState();
  }

  private resetFormState(): void {
  this.monumentForm.reset();

  if (this.shouldEdit && this.monument) {
    this.monumentForm.patchValue(this.monument);
    this.mapType = 'updateWaypoint';
    this.waypointToUpdate = L.latLng(this.monument.latitude, this.monument.longitude);
    this.monumentForm.get('creationYear')?.enable();
    this.monumentForm.get('status')?.enable();
  } else {
    this.monumentForm.patchValue({
      name: '',
      description: '',
      latitude: 0,
      longitude: 0,
      creationYear: 0,
      status: 'Active'
    });
    this.mapType = 'createWaypoint';
    this.waypointToUpdate = undefined;
    this.monumentForm.get('creationYear')?.disable();
    this.monumentForm.get('status')?.disable();
  }

  this.showMap = false;
  setTimeout(() => (this.showMap = true), 0);
}

  monumentForm = new FormGroup({
    name: new FormControl('', [Validators.required]),
    description: new FormControl('', [Validators.required]),
    latitude: new FormControl(0, [Validators.required]),
    longitude: new FormControl(0, [Validators.required]),
    creationYear: new FormControl({ value: 0, disabled: true }),
    status: new FormControl({ value: 'Active', disabled: true })
  });

  onMapClick(latLng: L.LatLng): void {
    this.monumentForm.patchValue({
      latitude: latLng.lat,
      longitude: latLng.lng
    });

    if (this.mapType === 'createWaypoint') {
      this.waypointSelected = true;
    }
  }

  addMonument(): void {
    if (!this.validateForm()) { this.monumentForm.markAllAsTouched(); return; }
    const monument: Monument = {
      id: 0,
      name: this.monumentForm.value.name || "",
      description: this.monumentForm.value.description || "",
      latitude: this.monumentForm.value.latitude || 0,
      longitude: this.monumentForm.value.longitude || 0,
      creationYear: new Date().getFullYear(),
      status: 'Active'
    };
    this.service.addMonument(monument).subscribe({
      next: () => { this.monumentUpdated.emit() }
    });
  }

  updateMonument(): void {
    if (!this.validateForm()) { this.monumentForm.markAllAsTouched(); return; }
    if (!this.monument) return;
    
    const monument: Monument = {
      id: this.monument.id,
      name: this.monumentForm.value.name || "",
      description: this.monumentForm.value.description || "",
      latitude: this.monumentForm.value.latitude || 0,
      longitude: this.monumentForm.value.longitude || 0,
      creationYear: this.monumentForm.value.creationYear || this.monument.creationYear,
      status: this.monumentForm.value.status || this.monument.status
    };
    this.service.updateMonument(monument.id, monument).subscribe({
      next: () => { this.monumentUpdated.emit(); }
    });
  }

  cancel(): void {
    this.monumentUpdated.emit();
  }

  validateForm(): boolean {
    return this.monumentForm.valid && (this.waypointSelected || this.shouldEdit);
  }
}
