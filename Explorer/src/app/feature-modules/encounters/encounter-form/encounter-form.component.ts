import { Component, EventEmitter, Input, OnChanges, OnInit, Output } from '@angular/core';
import { FormControl, FormGroup, Validators } from '@angular/forms';
import * as L from 'leaflet';
import { Encounter } from '../model/encounter';
import { EncounterCreate } from '../model/createEncounter';
import { EncountersService } from '../encounters.service';

@Component({
  selector: 'xp-encounter-form',
  templateUrl: './encounter-form.component.html',
  styleUrls: ['./encounter-form.component.css']
})
export class EncounterFormComponent implements OnChanges, OnInit {

  @Output() encounterUpdated = new EventEmitter<void>();
  @Input() encounter: Encounter | null = null;
  @Input() shouldEdit = false;

  mapType: 'createWaypoint' | 'updateWaypoint' = 'createWaypoint';
  waypointToUpdate?: L.LatLng;
  showMap = false;
  waypointSelected = false;

  typeOptions = [
    { value: 'Social', label: 'Social' },
    { value: 'Location', label: 'Location' },
    { value: 'Misc', label: 'Misc' }
  ];

  constructor(private encountersService: EncountersService) {}

  ngOnChanges(): void {
    this.resetFormState();
  }

  ngOnInit(): void {
    this.resetFormState();
  }

  encounterForm = new FormGroup({
    title: new FormControl('', [Validators.required]),
    description: new FormControl('', [Validators.required]),
    latitude: new FormControl(0, [Validators.required]),
    longitude: new FormControl(0, [Validators.required]),
    xp: new FormControl(0, [Validators.required, Validators.min(0)]),
    type: new FormControl('', [Validators.required])
  });

  private resetFormState(): void {
    this.encounterForm.reset();

    if (this.shouldEdit && this.encounter) {
      this.encounterForm.patchValue({
        title: this.encounter.title,
        description: this.encounter.description,
        latitude: this.encounter.latitude,
        longitude: this.encounter.longitude,
        xp: this.encounter.xp,
        type: this.encounter.type
      });
      this.mapType = 'updateWaypoint';
      this.waypointToUpdate = L.latLng(this.encounter.latitude, this.encounter.longitude);
    } else {
      this.encounterForm.patchValue({
        title: '',
        description: '',
        latitude: 0,
        longitude: 0,
        xp: 0,
        type: ''
      });
      this.mapType = 'createWaypoint';
      this.waypointToUpdate = undefined;
    }

    this.waypointSelected = false;
    this.showMap = false;
    setTimeout(() => (this.showMap = true), 0);
  }

  onMapClick(latLng: L.LatLng): void {
    this.encounterForm.patchValue({
      latitude: latLng.lat,
      longitude: latLng.lng
    });

    if (this.mapType === 'createWaypoint') {
      this.waypointSelected = true;
    }
  }

  addEncounter(): void {
    if (!this.validateForm()) { this.encounterForm.markAllAsTouched(); return; }
    const payload: EncounterCreate = {
      title: this.encounterForm.value.title || '',
      description: this.encounterForm.value.description || '',
      latitude: this.encounterForm.value.latitude || 0,
      longitude: this.encounterForm.value.longitude || 0,
      xp: this.encounterForm.value.xp || 0,
      type: this.encounterForm.value.type || ''
    };
    this.encountersService.create(payload).subscribe({
      next: () => this.encounterUpdated.emit()
    });
  }

  updateEncounter(): void {
    if (!this.encounter || !this.shouldEdit) { return; }
    if (!this.validateForm()) { this.encounterForm.markAllAsTouched(); return; }

    const payload: EncounterCreate = {
      title: this.encounterForm.value.title || '',
      description: this.encounterForm.value.description || '',
      latitude: this.encounterForm.value.latitude || 0,
      longitude: this.encounterForm.value.longitude || 0,
      xp: this.encounterForm.value.xp || 0,
      type: this.encounterForm.value.type || '',
    };

    this.encountersService.update(this.encounter.id, payload).subscribe({
      next: () => this.encounterUpdated.emit()
    });
  }

  cancel(): void {
    this.encounterUpdated.emit();
  }

  validateForm(): boolean {
    return this.encounterForm.valid && 
          (this.waypointSelected || this.shouldEdit) && 
          this.encounterForm.value.xp !== null &&
          this.encounterForm.value.xp !== undefined &&
          this.encounterForm.value.xp > 0;
  }

}
