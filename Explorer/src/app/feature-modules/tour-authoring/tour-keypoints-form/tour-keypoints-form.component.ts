import { Component, OnInit, Input, Output, EventEmitter, OnChanges, SimpleChanges } from '@angular/core';

import { Tour } from '../model/tour.model';

import { Keypoint } from '../model/keypoint.model';

import { FormBuilder, FormGroup, Validators, FormArray } from '@angular/forms';

import { TourService } from '../tour-authoring.service';

import { MatSnackBar } from '@angular/material/snack-bar';

import { UploadService } from 'src/app/shared/upload.service';

import { EncountersService } from '../../encounters/encounters.service';

import { EncounterCreate } from '../../encounters/model/createEncounter';

import * as L from 'leaflet';

import { MapKeypoint } from '../model/map-keypoint.model';

import { EmittedWaypoint } from 'src/app/shared/unified-map/unified-map.component';



export type KeypointFormMode = 'none' | 'view' | 'edit' | 'create';



@Component({

  selector: 'xp-tour-keypoints-form',

  templateUrl: './tour-keypoints-form.component.html',

  styleUrls: ['./tour-keypoints-form.component.css']

})

export class TourKeypointsFormComponent implements OnInit, OnChanges {

  @Input() tour: Tour;

  @Input() newKeypointCoordinates: L.LatLng;

  @Input() selectedMapObject: EmittedWaypoint | null = null;

  @Output() keypointsChanged = new EventEmitter<MapKeypoint[]>();

  // For parent tour-form to know which mode to render the map in

  @Output() formModeOutput = new EventEmitter<KeypointFormMode>();

  @Output() keypointToUpdate = new EventEmitter<MapKeypoint>();

  @Output() keypointSelected = new EventEmitter<L.LatLng>();

  @Output() mapObjectSelected = new EventEmitter<EmittedWaypoint>();

  @Output() mapObjectCleared = new EventEmitter<void>();

  @Output() refreshMap = new EventEmitter<void>();



  currentKeypoint: Keypoint | undefined;

  keypointForm: FormGroup;



  selectedImageFile: File | null = null;

  imagePreview: string | ArrayBuffer | null;



  // For form rendering

  formMode: KeypointFormMode = 'none';

  

  // Challenge toggle

  hasChallenge: boolean = false;

  existingKeypointHasChallenge: boolean = false;



  constructor(

    private fb: FormBuilder,

    private tourService: TourService,

    private snackBar: MatSnackBar,

    private uploadService: UploadService,

    private encountersService: EncountersService

  ){

    this.keypointForm = this.fb.group({

      title: ['', [Validators.required]],

      description: [''],

      imageUrl: [''],

      secret: [''],

      latitude: [45.246362, [Validators.required, Validators.min(-90), Validators.max(90)]],

      longitude: [19.852179, [Validators.required, Validators.min(-180), Validators.max(180)]],

      // Challenge fields

      challengeTitle: [''],

      challengeDescription: [''],

      challengeXp: [0, [Validators.min(0)]],

      challengeRequirements: this.fb.array([])

    });

  }



  ngOnInit(): void{

    this.formModeOutput.emit('view');

    if(this.tour.keypoints.length > 0){

      this.emitKeypoints();

    }

  }



  ngOnChanges(changes: SimpleChanges): void {

    if (changes['tour'] && this.tour && this.tour.keypoints.length > 0) {

      this.emitKeypoints();

    }



    if (changes['newKeypointCoordinates'] && this.newKeypointCoordinates) {

      this.keypointForm.patchValue({

        latitude: this.newKeypointCoordinates.lat,

        longitude: this.newKeypointCoordinates.lng

      });

    }



    if (changes['selectedMapObject'] && this.selectedMapObject) {

      this.populateFormFromMapObject(this.selectedMapObject);

    }

  }



  populateFormFromMapObject(mapObject: EmittedWaypoint): void {

    const object = mapObject.object;

    

    // Clear current keypoint to ensure we create a new one

    this.currentKeypoint = undefined;

    

    switch (mapObject.type) {

      case 'restaurant':

        this.populateFormFromRestaurant(object);

        break;

      case 'facility':

        this.populateFormFromFacility(object);

        break;

      case 'encounter':

        this.populateFormFromEncounter(object);

        break;

    }

    

    // Switch to create mode when a map object is selected

    this.formMode = 'create';

    this.formModeOutput.emit('create');

  }



  populateFormFromRestaurant(restaurant: any): void {

    this.keypointForm.patchValue({

      title: restaurant.name || '',

      description: `Restaurant: ${restaurant.name || ''}`,

      latitude: restaurant.latitude || 45.246362,

      longitude: restaurant.longitude || 19.852179

    });

  }



  populateFormFromFacility(facility: any): void {

    this.keypointForm.patchValue({

      title: facility.name || '',

      description: `Facility: ${facility.name || ''} (Category: ${facility.category || ''})`,

      latitude: facility.latitude || 45.246362,

      longitude: facility.longitude || 19.852179

    });

  }



  populateFormFromEncounter(encounter: any): void {

    this.keypointForm.patchValue({

      title: encounter.title || '',

      description: encounter.description || '',

      latitude: encounter.latitude || 45.246362,

      longitude: encounter.longitude || 19.852179

    });

  }



  emitKeypoints(): void {

    const keypoints = this.tour.keypoints.map(kp => ({

      latLng: L.latLng(kp.latitude, kp.longitude),

      name: kp.title

    }));



    this.keypointsChanged.emit(keypoints);

  }



  onSubmit(): void{

    if(this.keypointForm.valid){

      var keypointData = this.prepareKeypointData();



      if(this.formMode === 'edit'){

        this.updateKeypoint(keypointData);

      }

      else{

        this.addKeypoint(keypointData);

      }



      this.formMode = 'view';

      this.setFormEnabled(false);

      this.formModeOutput.emit('view');

    }

    else {

      this.showMessage('Please fill in all required fields correctly', 'error');

    }

  }



  get challengeRequirements(): FormArray {

    return this.keypointForm.get('challengeRequirements') as FormArray;

  }



  addRequirement(): void {

    this.challengeRequirements.push(this.fb.control('', Validators.required));

  }



  removeRequirement(index: number): void {

    this.challengeRequirements.removeAt(index);

  }



  toggleChallenge(checked: boolean): void {

    this.hasChallenge = checked;

    if (checked) {

      this.keypointForm.get('challengeTitle')?.setValidators([Validators.required]);

      this.keypointForm.get('challengeDescription')?.setValidators([Validators.required]);

      this.keypointForm.get('challengeXp')?.setValidators([Validators.required, Validators.min(1)]);

    } else {

      this.keypointForm.get('challengeTitle')?.clearValidators();

      this.keypointForm.get('challengeDescription')?.clearValidators();

      this.keypointForm.get('challengeXp')?.clearValidators();

      this.challengeRequirements.clear();

    }

    this.keypointForm.get('challengeTitle')?.updateValueAndValidity();

    this.keypointForm.get('challengeDescription')?.updateValueAndValidity();

    this.keypointForm.get('challengeXp')?.updateValueAndValidity();

  }



  showMessage(message: string, type: 'success' | 'error'): void {

    this.snackBar.open(message, 'Close', {

      duration: 3000,

      panelClass: type === 'success' ? 'success-snackbar' : 'error-snackbar'

    });

  }



  enableEditing(): void{

    if (!this.currentKeypoint) return;

    

    this.formMode='edit';

    this.formModeOutput.emit('edit');

    this.setFormEnabled(true);

    const keypoint: MapKeypoint = {

      name: this.currentKeypoint.title,

      latLng: L.latLng(this.currentKeypoint.latitude, this.currentKeypoint.longitude)

    };

    this.keypointToUpdate.emit(keypoint);

  }



  updateKeypoint(keypoint: Keypoint): void {

    if (!this.currentKeypoint) return;

    

    // Check if the user selected a new image

    const upload$ = this.selectedImageFile

      ? this.uploadService.uploadImage(this.selectedImageFile)

      : null;



    const update$ = (imageUrl?: string) => {

      keypoint.imageUrl = imageUrl ?? this.currentKeypoint!.imageUrl;



      this.tourService.updateKeypoint(this.tour.id, keypoint).subscribe({

        next: (updatedKeypoint) => {

          const index = this.tour.keypoints.findIndex(k => k === this.currentKeypoint);

          if (index !== -1) {

            this.tour.keypoints[index] = updatedKeypoint;

          }

          this.emitKeypoints();

          this.currentKeypoint = updatedKeypoint;





          this.showMessage('Keypoint updated successfully!', 'success');

          this.formMode = 'view';

          this.setFormEnabled(false);

          this.formModeOutput.emit('view');

        },

        error: (err) => {

          this.showMessage('Error updating keypoint: ' + err.message, 'error');

        }

      });

    };



    if (upload$) {

      // If new image selected, upload it first

      upload$.subscribe({

        next: (res) => update$(res.imageUrl),

        error: (err) => this.showMessage('Image upload failed: ' + err.message, 'error')

      });

    } else {

      update$();

    }

  }



  addKeypoint(keypoint: Keypoint): void {

    const add$ = (imageUrl?: string) => {

        keypoint.imageUrl = imageUrl ?? '';

        

        // If challenge is enabled, include encounter data in keypoint

        if (this.hasChallenge) {

          keypoint.encounter = {

            title: this.keypointForm.value.challengeTitle,

            description: this.keypointForm.value.challengeDescription,

            xp: this.keypointForm.value.challengeXp,

            type: 'KeypointChallenge'

            // No requirements for keypoint challenges - they're instant-complete

          };

        }



        this.tourService.addKeypoint(this.tour.id, keypoint).subscribe({

          next: (addedKeypoint) => {

            this.tour.keypoints.push(addedKeypoint);

            this.emitKeypoints();

            

            const message = this.hasChallenge 

              ? 'Keypoint and challenge added successfully!' 

              : 'Keypoint added successfully!';

            this.showMessage(message, 'success');

            

            // Clear the form and reset for next keypoint

            this.formMode = 'view';

            this.currentKeypoint = undefined;

            this.setFormEnabled(false);

            this.hasChallenge = false;

            this.challengeRequirements.clear();

            this.keypointForm.reset({

              latitude: 45.246362,

              longitude: 19.852179,

              title: '',

              description: '',

              secret: '',

              imageUrl: ''

            });

            

            // Clear the selected map object

            this.mapObjectCleared.emit();

            

            // Force map refresh to update keypoint states

            setTimeout(() => {

              this.refreshMap.emit();

            }, 200);

          },

          error: (err) => {

            this.showMessage('Error adding keypoint: ' + err.message, 'error');

          }

        });

      };



      if (this.selectedImageFile) {

        this.uploadService.uploadImage(this.selectedImageFile).subscribe({

          next: (res) => add$(res.imageUrl),

          error: (err) => this.showMessage('Image upload failed: ' + err.message, 'error')

        });

      } else {

        add$();

      }

  }



  resetForm(): void {

    if (this.formMode === 'edit' && this.currentKeypoint) {

      // Restore the form with the selected keypoint's original data

      this.keypointForm.patchValue({

        title: this.currentKeypoint.title,

        description: this.currentKeypoint.description,

        imageUrl: this.currentKeypoint.imageUrl,

        secret: this.currentKeypoint.secret,

        latitude: this.currentKeypoint.latitude,

        longitude: this.currentKeypoint.longitude

      });

      this.imagePreview = this.currentKeypoint.imageUrl || null;

    } else {

      // Reset for a new keypoint

      this.keypointForm.reset({

        title: '',

        description: '',

        imageUrl: '',

        secret: '',

        latitude: 44.787197,

        longitude: 20.457273 

      });

      this.imagePreview = null;

    }

    this.selectedImageFile = null;

    this.setFormEnabled(true);

  }



  prepareKeypointData(): Keypoint {

    const formValue = this.keypointForm.value;

    const keypoint: Keypoint = {

      title: formValue.title,

      description: formValue.description,

      imageUrl: "",

      secret: formValue.secret,

      latitude: formValue.latitude,

      longitude: formValue.longitude

    };



    if (this.formMode === 'edit' && this.currentKeypoint) {

      keypoint.id = this.currentKeypoint.id;

    }



    return keypoint;

  }



  onImageSelected(event: Event): void {

    const input = event.target as HTMLInputElement;

    if (input.files) {

      this.selectedImageFile = input.files[0];



      const reader = new FileReader();

      reader.onload = () => {

        this.imagePreview = reader.result;

      };

      reader.readAsDataURL(this.selectedImageFile);

    }

  }



  newKeypoint(){

    this.formMode = 'create';

    this.formModeOutput.emit('create');

    this.resetForm();

  }



  selectKeypoint(keypoint: Keypoint): void {

      this.currentKeypoint = keypoint;

      this.formMode = 'view';



      this.keypointForm.patchValue({

        title: keypoint.title,

        description: keypoint.description,

        imageUrl: keypoint.imageUrl,

        secret: keypoint.secret,

        latitude: keypoint.latitude,

        longitude: keypoint.longitude

      });



      this.imagePreview = keypoint.imageUrl || null;

      this.selectedImageFile = null;

      this.setFormEnabled(false);

      

      // Keep map interactive so user can still click to add new keypoints

      this.formModeOutput.emit('view');

      

      // Check if keypoint has a challenge

      if (keypoint.id) {

        this.encountersService.hasKeypointEncounter(keypoint.id).subscribe({

          next: (hasChallenge) => {

            this.existingKeypointHasChallenge = hasChallenge;

            if (hasChallenge) {

              // Load challenge details

              this.encountersService.getKeypointEncounter(keypoint.id!).subscribe({

                next: (encounter) => {

                  this.keypointForm.patchValue({

                    challengeTitle: encounter.title,

                    challengeDescription: encounter.description,

                    challengeXp: encounter.xp

                  });

                  // Load requirements

                  this.challengeRequirements.clear();

                  if (encounter.requirements) {

                    encounter.requirements.forEach(req => {

                      this.challengeRequirements.push(this.fb.control(req));

                    });

                  }

                },

                error: (err) => console.error('Error loading challenge details:', err)

              });

            }

          },

          error: (err) => {

            this.existingKeypointHasChallenge = false;

            console.error('Error checking for challenge:', err);

          }

        });

      }



      // Emit the selected keypoint location to the map

      this.keypointSelected.emit(L.latLng(keypoint.latitude, keypoint.longitude));

  }



  onCancel(): void {

    this.resetForm();

    if(this.tour.keypoints.length === 0){

      this.formMode = 'none';

    }

    else {

      this.emitKeypoints();

      this.formMode = 'view';

      this.setFormEnabled(false);

      this.formModeOutput.emit('view');

    }

  }



  onDelete(keypointId: number | undefined): void {

    if (keypointId == undefined) {

      this.showMessage('Cannot delete keypoint: ID is missing', 'error');

      return;

    }



    this.tourService.deleteKeypoint(this.tour.id, keypointId).subscribe({

      next: () => {

        // Remove from local array so UI updates

        this.tour.keypoints = this.tour.keypoints.filter(k => k.id !== keypointId);

        this.emitKeypoints();

        

        // Clear current keypoint and reset form to allow new keypoint creation

        this.currentKeypoint = undefined;

        this.formMode = 'none';

        this.setFormEnabled(false);

        this.keypointForm.reset({

          latitude: 45.246362,

          longitude: 19.852179,

          title: '',

          description: '',

          secret: '',

          imageUrl: ''

        });

        

        this.showMessage('Keypoint deleted successfully!', 'success');

        

        // Force map refresh by emitting keypoints update again

        setTimeout(() => {

          this.emitKeypoints();

        }, 100);

      },

      error: (err) => {

        console.error('Failed to delete keypoint', err);

        this.showMessage('Failed to delete keypoint', 'error');

      }

    });

  }



  // Helper function for enabling/disabling form

  private setFormEnabled(enabled: boolean): void {

    if (enabled) {

      this.keypointForm.enable();

    } else {

      this.keypointForm.disable();

    }

  }

}

