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
  requirements: string[] = [];
  newRequirementDescription: string = '';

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
    type: new FormControl('', [Validators.required]),
    range: new FormControl(0, [Validators.required, Validators.min(0)]),
    pplToSolve: new FormControl(0, [Validators.required, Validators.min(0)])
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
        type: this.encounter.type,
        range: this.encounter.range,
        pplToSolve: this.encounter.requiredPeopleCount
      });
      this.mapType = 'updateWaypoint';
      this.waypointToUpdate = L.latLng(this.encounter.latitude, this.encounter.longitude);
      if (this.encounter.requirements)
        this.requirements = this.encounter.requirements;
    } else {
      this.encounterForm.patchValue({
        title: '',
        description: '',
        latitude: 0,
        longitude: 0,
        xp: 0,
        type: '',
        range: 0,
        pplToSolve: 0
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
    let payload: EncounterCreate;
    if (this.encounterForm.value.type === 'Misc') {
      payload = {
        title: this.encounterForm.value.title || '',
        description: this.encounterForm.value.description || '',
        latitude: this.encounterForm.value.latitude || 0,
        longitude: this.encounterForm.value.longitude || 0,
        xp: this.encounterForm.value.xp || 0,
        type: this.encounterForm.value.type || '',
        requirements: this.requirements.length > 0 ? this.requirements : undefined,
        requiredPeopleCount: undefined,
        range: this.encounterForm.value.range || 0
      };
    } else if (this.encounterForm.value.type === 'Social') {
      payload = {
        title: this.encounterForm.value.title || '',
        description: this.encounterForm.value.description || '',
        latitude: this.encounterForm.value.latitude || 0,
        longitude: this.encounterForm.value.longitude || 0,
        xp: this.encounterForm.value.xp || 0,
        type: this.encounterForm.value.type || '',
        requirements: undefined,
        requiredPeopleCount: this.encounterForm.value.pplToSolve || 0,
        range: this.encounterForm.value.range || 0
      };
    } else {
      payload = {
        title: this.encounterForm.value.title || '',
        description: this.encounterForm.value.description || '',
        latitude: this.encounterForm.value.latitude || 0,
        longitude: this.encounterForm.value.longitude || 0,
        xp: this.encounterForm.value.xp || 0,
        type: this.encounterForm.value.type || '',
        requirements: undefined,
        requiredPeopleCount: undefined,
        range: this.encounterForm.value.range || 0
      };
    }
    console.log('Creating encounter with payload:', payload);
    this.encountersService.create(payload).subscribe({
      next: () => this.encounterUpdated.emit(),
      error: (err) => {
        console.error('Error creating encounter:', err);
        alert('Failed to create encounter: ' + (err.error?.message || err.message || 'Please try again'));
      }
    });
  }

  addRequirement(): void {
    if (this.newRequirementDescription.trim() === '') {
      return;
    }
    this.requirements.push(this.newRequirementDescription);
    this.newRequirementDescription = '';
  }

  deleteRequirement(index: number): void {
    this.requirements.splice(index, 1);
  }

  updateEncounter(): void {
    if (!this.encounter || !this.shouldEdit) { return; }
    if (!this.validateForm()) { this.encounterForm.markAllAsTouched(); return; }

    let payload: EncounterCreate;
    if (this.encounterForm.value.type === 'Misc') {
      payload = {
        title: this.encounterForm.value.title || '',
        description: this.encounterForm.value.description || '',
        latitude: this.encounterForm.value.latitude || 0,
        longitude: this.encounterForm.value.longitude || 0,
        xp: this.encounterForm.value.xp || 0,
        type: this.encounterForm.value.type || '',
        requirements: this.requirements || [],
        requiredPeopleCount: undefined,
        range: this.encounterForm.value.range || 0
      };
    } else if (this.encounterForm.value.type === 'Social') {
      payload = {
        title: this.encounterForm.value.title || '',
        description: this.encounterForm.value.description || '',
        latitude: this.encounterForm.value.latitude || 0,
        longitude: this.encounterForm.value.longitude || 0,
        xp: this.encounterForm.value.xp || 0,
        type: this.encounterForm.value.type || '',
        requirements: [],
        requiredPeopleCount: this.encounterForm.value.pplToSolve || 0,
        range: this.encounterForm.value.range || 0
      };
    } else {
      payload = {
        title: this.encounterForm.value.title || '',
        description: this.encounterForm.value.description || '',
        latitude: this.encounterForm.value.latitude || 0,
        longitude: this.encounterForm.value.longitude || 0,
        xp: this.encounterForm.value.xp || 0,
        type: this.encounterForm.value.type || '',
        requirements: [],
        requiredPeopleCount: undefined,
        range: this.encounterForm.value.range || 0
      };
    }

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
