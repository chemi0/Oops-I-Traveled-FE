import { Component, EventEmitter, Input, OnChanges, OnInit, Output } from '@angular/core';
import { FormControl, FormGroup, Validators } from '@angular/forms';
import * as L from 'leaflet';
import { Encounter } from '../model/encounter';
import { EncounterCreate } from '../model/createEncounter';
import { EncountersService } from '../encounters.service';
import { UploadService } from 'src/app/shared/upload.service';

@Component({
  selector: 'xp-encounter-form',
  templateUrl: './encounter-form.component.html',
  styleUrls: ['./encounter-form.component.css']
})
export class EncounterFormComponent implements OnChanges, OnInit {

  @Output() encounterUpdated = new EventEmitter<void>();
  @Input() encounter: Encounter | null = null;
  @Input() shouldEdit = false;
  @Input() shouldApprove = false;

  mapType: 'createWaypoint' | 'updateWaypoint' = 'createWaypoint';
  waypointToUpdate?: L.LatLng;
  hiddenWaypointToUpdate?: L.LatLng;
  showMap = false;
  waypointSelected = false;
  requirements: string[] = [];
  newRequirementDescription: string = '';
  hints: string[] = [];
  newHintsText: string = '';
  imagePath: string = '';
  selectedImageFile: File | null = null;

  typeOptions = [
    { value: 'Social', label: 'Social' },
    { value: 'Location', label: 'Location' },
    { value: 'Misc', label: 'Misc' }
  ];

  constructor(private encountersService: EncountersService, private uploadService: UploadService) {}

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
    hiddenLatitude: new FormControl(0),
    hiddenLongitude: new FormControl(0),
    range: new FormControl(0, [Validators.required, Validators.min(1)]),
    // pplToSolve: new FormControl(0, [Validators.required, Validators.min(0)]),
    pplToSolve: new FormControl(0),
    hints: new FormControl(''),
    imagePath: new FormControl('')
  });

  private resetFormState(): void {
    // Don't reset the form if we're editing, as this will clear the values we just set
    if (this.shouldEdit && this.encounter) {
      this.encounterForm.patchValue({
        title: this.encounter.title,
        description: this.encounter.description,
        latitude: this.encounter.latitude,
        longitude: this.encounter.longitude,
        xp: this.encounter.xp,
        type: this.encounter.type,
        hiddenLatitude: this.encounter.hiddenLatitude || 0,
        hiddenLongitude: this.encounter.hiddenLongitude || 0,
        range: this.encounter.range,
        pplToSolve: this.encounter.requiredPeopleCount
      });
      this.mapType = 'updateWaypoint';
      this.waypointToUpdate = L.latLng(this.encounter.latitude, this.encounter.longitude);
      
      // Set hidden waypoint if it exists
      if (this.encounter.hiddenLatitude && this.encounter.hiddenLongitude) {
        this.hiddenWaypointToUpdate = L.latLng(this.encounter.hiddenLatitude, this.encounter.hiddenLongitude);
      } else {
        this.hiddenWaypointToUpdate = undefined;
      }
      
      // Initialize requirements
      if (this.encounter.requirements) {
        this.requirements = [...this.encounter.requirements];
      } else {
        this.requirements = [];
      }
      
      // Initialize hints and hints text
      if (this.encounter.hints && this.encounter.hints.length > 0) {
        this.hints = [...this.encounter.hints];
        this.newHintsText = this.hints.join(', ');
      } else {
        this.hints = [];
        this.newHintsText = '';
      }
      
      // Initialize image path
      if (this.encounter.imagePath) {
        this.imagePath = this.encounter.imagePath;
      } else {
        this.imagePath = '';
      }
      
      this.waypointSelected = true; // Already have a waypoint when editing
    } else {
      // Only reset when creating new encounter
      this.encounterForm.reset({
        title: '',
        description: '',
        latitude: 0,
        longitude: 0,
        xp: 0,
        type: '',
        hiddenLatitude: 0,
        hiddenLongitude: 0,
        range: 0,
        pplToSolve: 0,
        hints: '',
        imagePath: ''
      });
      this.mapType = 'createWaypoint';
      this.waypointToUpdate = undefined;
      this.hiddenWaypointToUpdate = undefined;
      this.hints = [];
      this.newHintsText = '';
      this.imagePath = '';
      this.requirements = [];
      this.waypointSelected = false;
    }

    // Always refresh the map display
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

  onHiddenMapClick(latLng: L.LatLng): void {
    this.encounterForm.patchValue({
      hiddenLatitude: latLng.lat,
      hiddenLongitude: latLng.lng
    });
    
    // Update the waypoint to display on the map
    this.hiddenWaypointToUpdate = latLng;
  }

  addEncounter(): void {
    if (!this.validateForm()) { this.encounterForm.markAllAsTouched(); return; }
    
    // Parse hints from comma-separated text
    const parsedHints = this.newHintsText.split(',').map(hint => hint.trim()).filter(hint => hint !== '');
    
    let payload: EncounterCreate;
    if (this.encounterForm.value.type === 'Misc') {
      payload = {
        title: this.encounterForm.value.title || '',
        description: this.encounterForm.value.description || '',
        latitude: this.encounterForm.value.latitude || 0,
        longitude: this.encounterForm.value.longitude || 0,
        xp: this.encounterForm.value.xp || 0,
        type: this.encounterForm.value.type || '',
        approved: this.shouldApprove,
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
        approved: this.shouldApprove,
        requirements: undefined,
        requiredPeopleCount: this.encounterForm.value.pplToSolve || 0,
        range: this.encounterForm.value.range || 0
      };
    } else if (this.encounterForm.value.type === 'Location') {
      payload = {
        title: this.encounterForm.value.title || '',
        description: this.encounterForm.value.description || '',
        latitude: this.encounterForm.value.latitude || 0,
        longitude: this.encounterForm.value.longitude || 0,
        xp: this.encounterForm.value.xp || 0,
        type: this.encounterForm.value.type || '',
        approved: this.shouldApprove,
        hiddenLatitude: this.encounterForm.value.hiddenLatitude || 0,
        hiddenLongitude: this.encounterForm.value.hiddenLongitude || 0,
        requirements: [],
        requiredPeopleCount: undefined,
        range: this.encounterForm.value.range || 0,
        hints: parsedHints,
        imagePath: this.imagePath || undefined
      };
    } else {
      payload = {
        title: this.encounterForm.value.title || '',
        description: this.encounterForm.value.description || '',
        latitude: this.encounterForm.value.latitude || 0,
        longitude: this.encounterForm.value.longitude || 0,
        xp: this.encounterForm.value.xp || 0,
        approved: this.shouldApprove,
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

  onImageUpload(event: Event): void {
    const input = event.target as HTMLInputElement;
    if (input.files && input.files.length > 0) {
      this.selectedImageFile = input.files[0];
      
      this.uploadService.uploadImage(this.selectedImageFile).subscribe({
        next: (res) => {
          console.log('Upload response:', res);
          
          // Extract filename without using URL constructor
          const urlParts = res.imageUrl.split('/');
          const filename = urlParts[urlParts.length - 1];
          this.imagePath = `images/${filename}`;
          
          console.log('Component imagePath set to:', this.imagePath);
        },
        error: (err) => {
          console.error('Image upload failed:', err);
          alert('Image upload failed. Please try again.');
        }
      });
    }
}

  updateEncounter(): void {
    if (!this.encounter || !this.shouldEdit) { return; }
    if (!this.validateForm()) { this.encounterForm.markAllAsTouched(); return; }

    // Parse hints from comma-separated text
    const parsedHints = this.newHintsText.split(',').map(hint => hint.trim()).filter(hint => hint !== '');
    console.log(parsedHints);

    let payload: EncounterCreate;
    if (this.encounterForm.value.type === 'Misc') {
      payload = {
        title: this.encounterForm.value.title || '',
        description: this.encounterForm.value.description || '',
        latitude: this.encounterForm.value.latitude || 0,
        longitude: this.encounterForm.value.longitude || 0,
        xp: this.encounterForm.value.xp || 0,
        type: this.encounterForm.value.type || '',
        approved: this.encounter.approved,
        requirements: this.requirements || [],
        requiredPeopleCount: undefined,
        range: this.encounterForm.value.range || 0
      };
      console.log(payload);
      console.log(this.shouldApprove);
    } else if (this.encounterForm.value.type === 'Social') {
      payload = {
        title: this.encounterForm.value.title || '',
        description: this.encounterForm.value.description || '',
        latitude: this.encounterForm.value.latitude || 0,
        longitude: this.encounterForm.value.longitude || 0,
        xp: this.encounterForm.value.xp || 0,
        type: this.encounterForm.value.type || '',
        approved: this.encounter.approved,
        requirements: [],
        requiredPeopleCount: this.encounterForm.value.pplToSolve || 0,
        range: this.encounterForm.value.range || 0
      };
    } else if (this.encounterForm.value.type === 'Location') {
      payload = {
        title: this.encounterForm.value.title || '',
        description: this.encounterForm.value.description || '',
        latitude: this.encounterForm.value.latitude || 0,
        longitude: this.encounterForm.value.longitude || 0,
        xp: this.encounterForm.value.xp || 0,
        type: this.encounterForm.value.type || '',
        approved: this.encounter.approved,
        hiddenLatitude: this.encounterForm.value.hiddenLatitude || 0,
        hiddenLongitude: this.encounterForm.value.hiddenLongitude || 0,
        requirements: [],
        requiredPeopleCount: undefined,
        range: this.encounterForm.value.range || 0,
        hints: parsedHints,
        imagePath: this.imagePath || undefined
      };
    } else {
      payload = {
        title: this.encounterForm.value.title || '',
        description: this.encounterForm.value.description || '',
        latitude: this.encounterForm.value.latitude || 0,
        longitude: this.encounterForm.value.longitude || 0,
        xp: this.encounterForm.value.xp || 0,
        type: this.encounterForm.value.type || '',
        approved: this.shouldApprove,
        requirements: [],
        requiredPeopleCount: undefined,
        range: this.encounterForm.value.range || 0
      };
    }

    this.encountersService.update(this.encounter.id, payload).subscribe({
      next: () => this.encounterUpdated.emit(),
      error: (err) => {
        console.error('Error: ', err);
      }
    });
  }

  cancel(): void {
    this.encounterUpdated.emit();
  }

  validateForm(): boolean {
    console.log(this.encounterForm.value);
    return this.encounterForm.valid && 
          (this.waypointSelected || this.shouldEdit) && 
          this.encounterForm.value.xp !== null &&
          this.encounterForm.value.xp !== undefined &&
          this.encounterForm.value.xp > 0;
  }

}