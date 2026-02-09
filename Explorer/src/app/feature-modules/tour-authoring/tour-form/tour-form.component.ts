import { Component, OnInit, ViewChild } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { MatSnackBar } from '@angular/material/snack-bar';
import { MatDialog } from '@angular/material/dialog';
import { ActivatedRoute, Router } from '@angular/router';
import { Tour, TourStatus } from '../model/tour.model';
import { TourService } from '../tour-authoring.service';
import { AuthService } from '../../../infrastructure/auth/auth.service';
import * as L from 'leaflet';
import { MapKeypoint } from '../model/map-keypoint.model';
import { KeypointFormMode } from '../tour-keypoints-form/tour-keypoints-form.component';
import { MapService } from 'src/app/shared/map/map.service';
import { Equipment } from '../model/equipment.model';
import { TourEquipmentSelectorComponent } from '../tour-equipment-selector/tour-equipment-selector.component';
import { TransportTimeComponent } from '../transport-time-form/transport-time.component';
import { forkJoin } from 'rxjs';
import { UnifiedMapComponent, EmittedWaypoint } from 'src/app/shared/unified-map/unified-map.component';
import { TourMapMarkerFormComponent } from '../tour-map-marker-form/tour-map-marker-form.component';
import { UploadService } from 'src/app/shared/upload.service';
import { MapMarker } from '../model/map-marker.model';
import { TransportTime } from '../model/transport-time.model';

// Enum for progress bar 
export enum Progress {
  Creation = 'Creation',
  Details = 'Details',
  Publish = 'Publish'
}

@Component({
  selector: 'app-tours-form',
  templateUrl: './tour-form.component.html',
  styleUrls: ['./tour-form.component.css'],
})
export class ToursFormComponent implements OnInit {
  @ViewChild(TransportTimeComponent) transportTimeComponent!: TransportTimeComponent;
  @ViewChild('equipmentSelector') equipmentSelector!: TourEquipmentSelectorComponent;
  @ViewChild(UnifiedMapComponent) unifiedMapComponent!: UnifiedMapComponent;
  @ViewChild(TourMapMarkerFormComponent) mapMarkerForm!: TourMapMarkerFormComponent;

  // Make Progress enum accessible in template
  Progress = Progress;
  currentProgress: Progress = Progress.Creation;

  tourForm: FormGroup;
  isEditMode = false;
  editingTourId: number | null = null;
  currentTour: Tour;
  totalDistance: number = 0;

  selectedPlaylistId?: string;

  mapType: 'unified' | 'unified-static' = 'unified';
  keypointCoordinates: L.LatLng[] = [];
  keypointNames: string[] = [];
  keypoints: MapKeypoint[] = [];
  keypointToUpdate: L.LatLng;
  mapWidth: string = '100%';
  mapHeight: string = '500px';
  selectedLatLng: L.LatLng;
  tourStatusAction: 'Publish' | 'Archive' | 'Activate';
  isOverview = false;
  selectedMapType: 'all' | 'restaurant' | 'facility' | 'encounter' = 'all';
  selectedMapObject: EmittedWaypoint | null = null;

  difficultyLevels = [1, 2, 3, 4, 5];
  displayColumns: string[] = ['title', 'description', 'difficulty', 'status', 'price', 'tags', 'actions'];

  allEquipment: Equipment[] = [];
  tourEquipment: Equipment[] = [];
  transportTimes: TransportTime[] = [];

  constructor(
    private fb: FormBuilder,
    private tourService: TourService,
    private mapService: MapService,
    private snackBar: MatSnackBar,
    public dialog: MatDialog,
    private route: ActivatedRoute,
    private authService: AuthService,
    private router: Router,
    private uploadService: UploadService,
  ) {
    this.tourForm = this.fb.group({
      title: ['', [Validators.required, Validators.minLength(3)]],
      description: ['', [Validators.required, Validators.minLength(10)]],
      difficulty: [1, [Validators.required, Validators.min(1), Validators.max(5)]],
      tags: ['', Validators.required],
      status: [TourStatus.Draft, Validators.required],
      price: [0, [Validators.required, Validators.min(0)]]
    });
  }

  ngOnInit(): void {
    this.initNewTour();
    this.loadEquipment();

    this.route.params.subscribe(params => {
      const tourId = params['id'];
      if (tourId) {
        this.loadTourForEdit(+tourId);
      }
    });
  }

  // Helper methods for template
  isCreationStep(): boolean {
    return this.currentProgress === Progress.Creation;
  }

  isDetailsStep(): boolean {
    return this.currentProgress === Progress.Details;
  }

  isPublishStep(): boolean {
    return this.currentProgress === Progress.Publish;
  }

  // Check if form is valid for current step
  canSubmitCurrentStep(): boolean {
    if (this.currentProgress === Progress.Creation) {
      // For creation, just check basic form validity
      return this.tourForm.valid;
    }
    // For other steps, additional checks might be needed
    return this.tourForm.valid;
  }

  onKeypointsUpdated(keypoints: MapKeypoint[]): void {
    this.keypoints = keypoints;
    this.keypointCoordinates = [...this.keypoints.map(k => k.latLng)];
    this.keypointNames = [...this.keypoints.map(k => k.name)];
    this.totalDistance = this.mapService.getTotalDistance(this.keypointCoordinates);
  }

  onMapClicked(latLng: L.LatLng): void {
    this.selectedLatLng = latLng;
  }

  onMapMarkerClicked(emittedWaypoint: EmittedWaypoint): void {
    // Handle clicks on restaurants, facilities, or encounters
    console.log('Map marker clicked:', emittedWaypoint);
    this.selectedMapObject = emittedWaypoint;
    
    // Set the selected location for the keypoint
    const object = emittedWaypoint.object;
    this.selectedLatLng = L.latLng(object.latitude, object.longitude);
  }

  onMapTypeChanged(type: 'all' | 'restaurant' | 'facility' | 'encounter'): void {
    this.selectedMapType = type;
  }

  onMapObjectCleared(): void {
    this.selectedMapObject = null;
  }

  onRefreshMap(): void {
    // Force complete map refresh by changing map type temporarily
    if (this.unifiedMapComponent) {
      const currentMapType = this.mapType;
      
      // Temporarily change map type to force recreation
      this.mapType = this.mapType === 'unified' ? 'unified-static' : 'unified';
      
      // Restore original map type after a short delay
      setTimeout(() => {
        this.mapType = currentMapType;
      }, 100);
    }
  }

  onWaypointUpdate(waypointIndex: number, newLatLng: L.LatLng): void {
    // Handle waypoint updates if needed in the future
    if (waypointIndex >= 0 && waypointIndex < this.keypointCoordinates.length) {
      this.keypointCoordinates[waypointIndex] = newLatLng;
      // Update the corresponding keypoint if it exists
      if (waypointIndex < this.keypoints.length) {
        this.keypoints[waypointIndex].latLng = newLatLng;
      }
      // Recalculate total distance
      this.totalDistance = this.mapService.getTotalDistance(this.keypointCoordinates);
    }
  }

  onKeypointSelected(selectedKeypointLatLng: L.LatLng): void {
    this.selectedLatLng = selectedKeypointLatLng;
  }

  onKeypointFormActive(formModeOutput: KeypointFormMode): void {
    if (formModeOutput === 'create') {
      this.mapType = 'unified';
    }
    if (formModeOutput === 'view') {
      this.mapType = 'unified-static';
    }
    if (formModeOutput === 'edit') {
      this.mapType = 'unified';
    }
  }

  onKeypointUpdated(keypoint: MapKeypoint): void {
    this.keypointToUpdate = keypoint.latLng;
  }

  get isDraft(): boolean {
    return this.tourForm.get('status')?.value === TourStatus.Draft;
  }

  loadTourForEdit(tourId: number): void {
    this.tourService.getTourById(tourId).subscribe({
      next: (tour) => {
        this.transportTimes = (tour.transportTimes || []).map(tt => ({ ...tt }));
        this.currentTour = tour;
        this.editTour(tour);
      },
      error: (err) => {
        const errorMessage = err.error?.message || err.message || 'Failed to load tour';
        this.showMessage('Error loading tour: ' + errorMessage, 'error');
      }
    });
  }

  loadEquipment(): void {
    this.tourService.getAllEquipment().subscribe({
      next: (result) => {
        this.allEquipment = result.results;
      },
      error: (err) => {
        const errorMessage = err.error?.message || err.message || 'Failed to fetch equipment';
        this.showMessage('Error fetching equipment: ' + errorMessage, 'error');
      }
    });
  }

  onSubmit(): void {
    console.log('Form submitted', {
      valid: this.tourForm.valid,
      value: this.tourForm.value,
      errors: this.tourForm.errors
    });

    if (this.tourForm.valid) {
      const tourData = this.prepareTourData();

      if (this.isEditMode && this.editingTourId) {
        this.updateTour(tourData);
        this.applyEquipmentChanges();
        this.applyMapMarkerChanges();
      } else {
        this.createTour(tourData);
      }
    } else {
      // Log which fields are invalid
      Object.keys(this.tourForm.controls).forEach(key => {
        const control = this.tourForm.get(key);
        if (control && control.invalid) {
          console.log(`Invalid field: ${key}`, control.errors);
        }
      });
      this.showMessage('Please fill in all required fields correctly', 'error');
    }
  }

  prepareTourData(): Tour {
    const formValue = this.tourForm.value;
    const tagsArray = formValue.tags.split(',').map((tag: string) => tag.trim()).filter((tag: string) => tag);

    return {
      id: this.editingTourId || 0,
      creatorId: this.authService.currentUser.id,
      title: formValue.title,
      description: formValue.description,
      difficulty: formValue.difficulty,
      tags: tagsArray,
      status: formValue.status,
      price: formValue.price,
      keypoints: [],
      equipment: [],
      transportTimes: this.transportTimeComponent?.getTransportTimes() || [],
      playlistId: this.selectedPlaylistId
  
    };
  }

    onPlaylistSelected(playlistId: string): void {
    this.selectedPlaylistId = playlistId;
  }

  createTour(tour: Tour): void {
    this.tourService.addTour(tour).subscribe({
      next: (createdTour) => {
        const transportTimes = this.transportTimeComponent?.getTransportTimes() || [];
        if (transportTimes.length > 0) {
          const transportTimeObservables = transportTimes.map(tt => {
            return this.tourService.addTransportTime(createdTour.id, tt);
          });

          forkJoin(transportTimeObservables).subscribe({
            next: () => {
              this.showMessage('Tour and transport times created successfully!', 'success');
              this.router.navigate(['/manage-tours']);
            },
            error: (err) => {
              const errorMessage = err.error?.message || err.message || 'Failed to add transport times';
              this.showMessage('Tour created but error adding transport times: ' + errorMessage, 'error');
              this.router.navigate(['/manage-tours']);
            }
          });
        } else {
          this.showMessage('Tour created successfully!', 'success');
          this.router.navigate(['/manage-tours']);
        }
      },
      error: (err) => {
        const errorMessage = err.error?.message || err.message || 'Failed to create tour';
        this.showMessage('Error creating tour: ' + errorMessage, 'error');
      }
    });
  }

  updateTour(tour: Tour): void {
    this.tourService.updateTour(tour).subscribe({
      next: (updatedTour) => {
        const currentTransportTimes = this.transportTimeComponent?.getTransportTimes() || [];
        const originalTransportTimes = this.transportTimes;

        const originalIds = new Set(
          originalTransportTimes
            .map(tt => tt.id)
            .filter((id): id is number => id !== undefined)
        );

        const toAdd = currentTransportTimes.filter(
          tt => tt.id === undefined || !originalIds.has(tt.id)
        );

        const observables = [];

        // Add new transport times
        if (toAdd.length > 0) {
          const addObservables = toAdd.map(tt => 
            this.tourService.addTransportTime(tour.id, tt)
          );
          observables.push(...addObservables);
        }

        // Delete removed transport times
        const toDelete = originalTransportTimes
          .filter(ott => !currentTransportTimes.some(ctt => ctt.id === ott.id));
        
        if (toDelete.length > 0) {
          const deleteObservables = toDelete.map(tt => 
            this.tourService.deleteTransportTime(tour.id, tt.id!)
          );
          observables.push(...deleteObservables);
        }

        if (observables.length > 0) {
          forkJoin(observables).subscribe({
            next: () => {
              this.showMessage('Tour and transport times updated successfully!', 'success');
            },
            error: (err) => {
              const errorMessage = err.error?.message || err.message || 'Failed to update transport times';
              this.showMessage('Tour updated but error updating transport times: ' + errorMessage, 'error');
            }
          });
        } else {
          this.showMessage('Tour updated successfully!', 'success');
        }
      },
      error: (err) => {
        const errorMessage = err.error?.message || err.message || 'Failed to update tour';
        this.showMessage('Error updating tour: ' + errorMessage, 'error');
      }
    });
  }

  editTour(tour: Tour): void {
    this.isEditMode = true;
    this.editingTourId = tour.id;
    this.currentProgress = Progress.Details;
    this.mapType = 'unified-static';

    this.tourForm.patchValue({
      title: tour.title,
      description: tour.description,
      difficulty: tour.difficulty,
      tags: tour.tags.join(', '),
      status: tour.status,
      price: tour.price
    });

    this.tourEquipment = tour.equipment;
    this.selectedPlaylistId = tour.playlistId;
    
    // Load existing keypoints into the map
    if (tour.keypoints && tour.keypoints.length > 0) {
      this.keypoints = tour.keypoints.map(kp => ({
        latLng: L.latLng(kp.latitude, kp.longitude),
        name: kp.title
      }));
      this.keypointCoordinates = [...this.keypoints.map(k => k.latLng)];
      this.keypointNames = [...this.keypoints.map(k => k.name)];
      this.totalDistance = this.mapService.getTotalDistance(this.keypointCoordinates);
    }
  }

  deleteTour(id: number): void {
    if (confirm('Are you sure you want to delete this tour?')) {
      this.tourService.deleteTour(id).subscribe({
        next: () => {
          this.showMessage('Tour deleted successfully!', 'success');
          if (this.editingTourId === id) {
            this.resetForm();
          }
        },
        error: (err) => {
          const errorMessage = err.error?.message || err.message || 'Failed to delete tour';
          this.showMessage('Error deleting tour: ' + errorMessage, 'error');
        }
      });
    }
  }

  resetForm(): void {
    this.tourForm.reset({
      difficulty: 1,
      status: TourStatus.Draft,
      price: 0
    });
    this.isEditMode = false;
    this.currentProgress = Progress.Creation;
    this.editingTourId = null;
    if (this.transportTimeComponent) {
      this.transportTimeComponent.reset();
    }
    this.router.navigate(['/manage-tours']);
  }

  showMessage(message: string, type: 'success' | 'error'): void {
    this.snackBar.open(message, 'Close', {
      duration: 3000,
      panelClass: type === 'success' ? 'success-snackbar' : 'error-snackbar'
    });
  }

  getDifficultyStars(difficulty: number): string {
    return '⭐'.repeat(difficulty);
  }

  showOverview(): void {
    if (this.tourForm.valid) {
      //Update tour and update keypoints
      if (this.isEditMode && this.editingTourId) {
        const tourData = this.prepareTourData();
        this.tourService.updateTour(tourData).subscribe({
          next: () => {
            this.showMessage('Tour updated successfully!', 'success');
          },
          error: (err) => {
            const errorMessage = err.error?.message || err.message || 'Failed to update tour';
            this.showMessage('Error updating tour: ' + errorMessage, 'error');
          }
        });
      }

      this.applyEquipmentChanges();
      this.isOverview = true;
      this.tourForm.disable();
      this.currentProgress = Progress.Publish;
    } else {
      this.showMessage('Please fill in all required fields correctly', 'error');
    }
  }

  closeOverview(): void {
      this.isOverview = false;
      this.tourForm.enable();
      this.currentProgress = Progress.Details;
  }

  publishTour(): void {    
    this.isOverview = false;
    this.tourForm.enable();
    
    if (this.tourForm.valid && this.editingTourId) {
   
      // Publish the tour
      this.tourService.publishTour(this.editingTourId).subscribe({
        next: () => {
          this.showMessage('Tour published successfully!', 'success');
          this.router.navigate(['/manage-tours']);
        },
        error: (err) => {
          const errorMessage = err.error?.message || err.message || 'Failed to publish tour';
          this.showMessage('Error publishing tour: ' + errorMessage, 'error');
        }
      });
    }
  }

  initNewTour(): void {
    this.isEditMode = false;
    this.editingTourId = null;
    this.currentTour = {
      id: 0,
      creatorId: this.authService.currentUser.id,
      title: '',
      description: '',
      difficulty: 1,
      tags: [],
      status: TourStatus.Draft,
      price: 0,
      keypoints: [],
      equipment: [],
      transportTimes: []
    };

    this.tourForm.reset({
      difficulty: 1,
      status: TourStatus.Draft,
      price: 0
    });
    
    this.keypoints = [];
    this.keypointCoordinates = [];
    this.keypointNames = [];
    this.totalDistance = 0;
    this.tourEquipment = [];
    this.transportTimes = [];
    this.currentProgress = Progress.Creation;
    this.mapType = 'unified';
  }

  applyEquipmentChanges(): void {
    if (!this.equipmentSelector || !this.editingTourId) return;
    
    const tourId = this.editingTourId;

    this.equipmentSelector.addedEquipmentIds.forEach(id =>
      this.tourService.addEquipment(tourId, id).subscribe()
    );

    this.equipmentSelector.removedEquipmentIds.forEach(id =>
      this.tourService.removeEquipment(tourId, id).subscribe()
    );
  }

  applyMapMarkerChanges(): void {
    if(!this.mapMarkerForm || !this.editingTourId) return;

    const tourId = this.editingTourId;

    const uploadedFile = this.mapMarkerForm.uploadedFile;

    const addMarker$ = (imageUrl?: string | null) => {
      const mapMarker: MapMarker = {
        imageUrl: imageUrl ?? ''
      };

      this.tourService.addMapMarker(tourId, mapMarker).subscribe();
    }

    const updateMarker$ = (imageUrl?: string | null) => {
      const markerId: number | undefined = this.mapMarkerForm.currentMarkerId;
      
      if (markerId == null) return;
      
      const mapMarker: MapMarker = {
        id: markerId,
        imageUrl: imageUrl ?? ''
      };

      this.tourService.updateMapMarker(tourId, mapMarker).subscribe();
    }

    if(this.mapMarkerForm.wasNewImageUploaded){
      //Delete
      if(this.currentTour.mapMarker && uploadedFile == null){
        this.tourService.deleteMapMarker(tourId).subscribe()
      }

      // Update
      if(this.currentTour.mapMarker && uploadedFile){
        this.uploadService.uploadImage(uploadedFile).subscribe({
            next: (res) => updateMarker$(res.imageUrl),
            error: (err) => this.showMessage('Adding marker failed: ' + err.message, 'error')
          });
      }

      // Add
      if(!this.currentTour.mapMarker && uploadedFile){
        this.uploadService.uploadImage(uploadedFile).subscribe({
            next: (res) => addMarker$(res.imageUrl),
            error: (err) => this.showMessage('Adding marker failed: ' + err.message, 'error')
          });
      }
    }
  }
}