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

  @Component({
    selector: 'app-tours-form',
    templateUrl: './tour-form.component.html',
    styleUrls: ['./tour-form.component.css'],
  })
  export class ToursFormComponent implements OnInit {
    tourForm: FormGroup;
    tours: Tour[] = [];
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

  statusOptions = [
    { label: 'Draft', value: TourStatus.Draft },
    { label: 'Published', value: TourStatus.Published },
    { label: 'Archived', value: TourStatus.Archived }
  ];
  difficultyLevels = [1, 2, 3, 4, 5];
  displayColumns: string[] = ['title', 'description', 'difficulty', 'status', 'price', 'tags', 'actions'];

  allEquipment: Equipment[] = [];
  tourEquipment: Equipment[] = [];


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
      this.loadTours();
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
          this.currentTour = tour;
          this.editTour(tour);
          this.updateTourStateButton();
        },
        error: (err) => {
          this.showMessage('Error loading tour: ' + err.message, 'error');
        }
      });
    }

  loadTours(): void {
    this.tourService.getTours().subscribe({
      next: (result) => {
        this.tours = result.results;
      },
      error: (err) => {
        this.showMessage('Error loading tours: ' + err.message, 'error');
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
    };
  }

    createTour(tour: Tour): void {
      this.tourService.addTour(tour).subscribe({
        next: (createdTour) => {
          this.tours.push(createdTour);
          this.showMessage('Tour created successfully!', 'success');
          this.resetForm();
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
          const index = this.tours.findIndex(t => t.id === updatedTour.id);
          if (index !== -1) {
            this.tours[index] = updatedTour;
          }
          this.showMessage('Tour updated successfully!', 'success');
          this.resetForm();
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
            this.tours = this.tours.filter(t => t.id !== id);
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