  import { Component, OnInit, ViewChild } from '@angular/core';
  import { FormBuilder, FormGroup, Validators, ReactiveFormsModule } from '@angular/forms';
  import { MatSnackBar, MatSnackBarModule } from '@angular/material/snack-bar';
  import { MatDialog, MatDialogModule } from '@angular/material/dialog';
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
import { TransportTime } from '../model/transport-time.model';

  @Component({
    selector: 'app-tours-form',
    templateUrl: './tour-form.component.html',
    styleUrls: ['./tour-form.component.css'],
  })
  export class ToursFormComponent implements OnInit {
    @ViewChild(TransportTimeComponent) transportTimeComponent!: TransportTimeComponent;
  tourForm: FormGroup;
      isEditMode = false;
    editingTourId: number | null = null;
    currentTour: Tour;
    totalDistance: number = 0;

    mapType: 'default' | 'createWaypoint' | 'updateWaypoint' | 'showRoute' | 'showWaypoints' = 'showRoute';
    keypointCoordinates: L.LatLng[] = [];
    keypointNames: string[] = []
    keypoints: MapKeypoint[] = [];
    keypointToUpdate: L.LatLng;
    mapWidth: string = '100%';
    mapHeight: string = '100%';

    // For tour-keypoints-form
    selectedLatLng: L.LatLng;

    // For activate-archive-publish
    tourStatusAction: 'Publish' | 'Archive' | 'Activate';

    onKeypointsUpdated(keypoints: MapKeypoint[]){
      this.keypoints = keypoints;

      this.keypointCoordinates = [...this.keypoints.map(k => k.latLng)];
      this.keypointNames = [...this.keypoints.map(k => k.name)];

      this.totalDistance = this.mapService.getTotalDistance(this.keypointCoordinates);
    }

    onMapClicked(latLng: L.LatLng): void{
      this.selectedLatLng = latLng;
    }

    onKeypointSelected(selectedKeypointLatLng: L.LatLng): void{
      this.selectedLatLng = selectedKeypointLatLng;
    }

    // Change map type depending on whether user is editing keypoints or not
    onKeypointFormActive(formModeOutput: KeypointFormMode){
      if(formModeOutput === 'create'){
        this.mapType = 'createWaypoint';
      }
      if(formModeOutput === 'view'){
        this.mapType = 'showRoute';
      }
      if(formModeOutput === 'edit'){
        this.mapType = 'updateWaypoint';
      }
    }

    onKeypointUpdated(keypoint: MapKeypoint){
      this.keypointToUpdate = keypoint.latLng;
    }

  get isDraft(): boolean {
    return this.tourForm.get('status')?.value === TourStatus.Draft;
  }

  statusOptions = [
    { label: 'Draft', value: TourStatus.Draft },
    { label: 'Published', value: TourStatus.Published },
    { label: 'Archived', value: TourStatus.Archived }
  ];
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

    loadTourForEdit(tourId: number): void {
      this.tourService.getTourById(tourId).subscribe({
        next: (tour) => {

        // Clone instead of making this.transportTimes point to the same list
        this.transportTimes = (tour.transportTimes || []).map(tt => ({ ...tt }));
        if (this.transportTimeComponent) {
          this.transportTimeComponent.setTransportTimes(this.transportTimes);
        }

          this.currentTour = tour;
          this.editTour(tour);
          this.updateTourStateButton();
        },
        error: (err) => {
          this.showMessage('Error loading tour: ' + err.message, 'error');
        }
      });
    }

  loadEquipment(): void {
    this.tourService.getAllEquipment().subscribe({
      next: (result) => {
        this.allEquipment = result.results;
      },
      error: (err) => {
        this.showMessage('Error fetching equipment: ' + err.message, 'error');
      }
    })
  }

    onSubmit(): void {
      if (this.tourForm.valid) {
        var tourData = this.prepareTourData();

      if (this.isEditMode && this.editingTourId) {
        this.updateTour(tourData);
        this.applyEquipmentChanges();
      } else {
        this.createTour(tourData);
      }
    } else {
      this.showMessage('Please fill in all required fields correctly', 'error');
    }
  }

    prepareTourData(): Tour {
      const formValue = this.tourForm.value;
      const tagsArray = formValue.tags.split(',').map((tag: string) => tag.trim()).filter((tag: string) => tag);

      var index: number = formValue.status;

    return {
      id: this.editingTourId || 0,
      creatorId: this.authService.currentUser.id,
      title: formValue.title,
      description: formValue.description,
      difficulty: formValue.difficulty,
      tags: tagsArray,
      status: index,
      price: formValue.price,
      keypoints: [],
      equipment: [],
      transportTimes: this.transportTimeComponent.getTransportTimes()
    };
  }

    createTour(tour: Tour): void {
    // debugger;
      this.tourService.addTour(tour).subscribe({
        next: (createdTour) => {
          // debugger;
        const transportTimes = this.transportTimeComponent.getTransportTimes();
        if (transportTimes.length > 0) {
          const transportTimeObservables = transportTimes.map(tt => {
            return this.tourService.addTransportTime(createdTour.id, tt);
          });

          forkJoin(transportTimeObservables).subscribe({
            next: () => {
              this.showMessage('Tour and transport times created successfully!', 'success');
              this.resetForm();
            },
            error: (err) => {
              this.showMessage('Tour created but error adding transport times: ' + err.message, 'error');
              this.resetForm();
            }
          });
        } else {
            this.showMessage('Tour created successfully!', 'success');
            this.resetForm();
        }
          this.router.navigate(['/tour', createdTour.id]);
        },
        error: (err) => {
          this.showMessage('Error creating tour: ' + err.message, 'error');
        }
      });
    }

  updateTour(tour: Tour): void {
    this.tourService.updateTour(tour).subscribe({
      next: (updatedTour) => {
        // debugger;

        const currentTransportTimes = this.transportTimeComponent.getTransportTimes();
        const originalTransportTimes = this.transportTimes;

        // Build a set of original IDs
        const originalIds = new Set(
          originalTransportTimes
            .map(tt => tt.id)
            .filter((id): id is number => id !== undefined)
        );

        // New = not in originals
        const toAdd = currentTransportTimes.filter(
          tt => tt.id === undefined || !originalIds.has(tt.id)
        );

        const observables = [];

        // Add new transport times
        const output = toAdd
          .map(tt => {
            return this.tourService.addTransportTime(tour.id, tt);
          });
        observables.push(...output);

        // Nisam sigurna kako osmisliti resenje za update, 
        // trenutno svakako ne moze da se radi pa cu ostaviti ovako.
        // S ovakvim setupom, kontam da bi u TransportTimeComponent samo
        // dodali neku updateTransportType funkciju i niz updatedTransportTimes
        // ili nesto slicno, i onda to vratili u ovu komponentu, pa radili
        // const toUpdate = updatedTransportTimes.map....
        // Update existing transport times
        // const toUpdate = currentTransportTimes
        //   .filter(tt => tt.id !== undefined && originalIds.has(tt.id))
        //   .map(tt => this.tourService.updateTransportTime(tour.id, tt));
        // observables.push(...toUpdate);

        // Delete removed transport times
        const toDelete = originalTransportTimes
          .filter(ott => !currentTransportTimes.some(ctt => ctt.id === ott.id))
          .map(tt => this.tourService.deleteTransportTime(tour.id, tt.id!));
        observables.push(...toDelete);

        if (observables.length > 0) {
          forkJoin(observables).subscribe({
            next: () => {
              this.showMessage('Tour and transport times updated successfully!', 'success');
              this.resetForm();
            },
            error: (err) => {
              this.showMessage('Tour updated but error updating transport times: ' + err.message, 'error');
              this.resetForm();
            }
          });
        } else {
          this.showMessage('Tour updated successfully!', 'success');
          this.resetForm();
        }
      },
      error: (err) => {
        this.showMessage('Error updating tour: ' + err.message, 'error');
      }
    });
  }

    editTour(tour: Tour): void {
      this.isEditMode = true;
      this.editingTourId = tour.id;

    this.tourForm.patchValue({
      title: tour.title,
      description: tour.description,
      difficulty: tour.difficulty,
      tags: tour.tags.join(', '),
      status: tour.status,
      price: tour.price
    });

    this.tourEquipment = tour.equipment;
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
            this.showMessage('Error deleting tour: ' + err.message, 'error');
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
      this.editingTourId = null;
      if (this.transportTimeComponent) {
      this.transportTimeComponent.reset();
    }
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
    
    initNewTour(): void {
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
  }

  @ViewChild('equipmentSelector')
  equipmentSelector!: TourEquipmentSelectorComponent;

  applyEquipmentChanges(): void {
    const tourId = this.editingTourId!;
    
    this.equipmentSelector.addedEquipmentIds.forEach(id =>
      this.tourService.addEquipment(tourId, id).subscribe()
    );

    this.equipmentSelector.removedEquipmentIds.forEach(id =>
      this.tourService.removeEquipment(tourId, id).subscribe()
    );
  }

  updateTourStatus(): void{
    if(this.currentTour.status === TourStatus.Draft){
      this.tourService.publishTour(this.currentTour.id).subscribe({
        next: (result) => {
          this.currentTour.status = TourStatus.Published;
          this.updateTourStateButton();
          this.showMessage('Tour successfully published!', 'success');
        },
        error: (err) => {
          this.showMessage('Error publishing tour: ' + err.error, 'error');
        }
      });
    }
    if(this.currentTour.status === TourStatus.Published){
      this.tourService.archiveTour(this.currentTour.id).subscribe({
        next: (result) => {
          this.currentTour.status = TourStatus.Archived;
          this.updateTourStateButton();
          this.showMessage('Tour successfully archived!', 'success');
        },
        error: (err) => {
          this.showMessage('Error archiving tour: ' + err.error, 'error');
        }
      });
    }
    if(this.currentTour.status === TourStatus.Archived){
      this.tourService.activateTour(this.currentTour.id).subscribe({
        next: (result) => {
          this.currentTour.status = TourStatus.Published;
          this.updateTourStateButton();
          this.showMessage('Tour successfully activated!', 'success');
        },
        error: (err) => {
          this.showMessage('Error activating tour: ' + err.error, 'error');
        }
      });
    }
   
  }

  private updateTourStateButton(): void{
    console.log(this.currentTour.status);
    if(this.currentTour && this.currentTour.status === TourStatus.Draft){
      this.tourStatusAction = 'Publish';
    }
    if(this.currentTour && this.currentTour.status === TourStatus.Archived){
      this.tourStatusAction = 'Activate';
    }
    if(this.currentTour && this.currentTour.status === TourStatus.Published){
      this.tourStatusAction = 'Archive';
    }
  }

}