import { Component, OnInit, ViewChild } from '@angular/core';
import { FormBuilder, FormGroup, Validators, ReactiveFormsModule } from '@angular/forms';
import { MatSnackBar, MatSnackBarModule } from '@angular/material/snack-bar';
import { MatDialog, MatDialogModule } from '@angular/material/dialog';
import { ActivatedRoute } from '@angular/router';
import { Tour, TourStatus } from '../model/tour.model';
import { TourService } from '../tour-authoring.service';
import { AuthService } from '../../../infrastructure/auth/auth.service';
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

  statusOptions = [
    { label: 'Draft', value: TourStatus.Draft },
    { label: 'Published', value: TourStatus.Published },
    { label: 'Archived', value: TourStatus.Archived }
  ];
  difficultyLevels = [1, 2, 3, 4, 5];
  displayColumns: string[] = ['title', 'description', 'difficulty', 'status', 'price', 'tags', 'actions'];
  transportTimes: TransportTime[] = [];

  constructor(
    private fb: FormBuilder,
    private tourService: TourService,
    private snackBar: MatSnackBar,
    public dialog: MatDialog,
    private route: ActivatedRoute,
    private authService: AuthService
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

        this.transportTimes = tour.transportTimes;
        if (this.transportTimeComponent) {
          this.transportTimeComponent.setTransportTimes(this.transportTimes);
        }

        this.editTour(tour);
      },
      error: (err) => {
        this.showMessage('Error loading tour: ' + err.message, 'error');
      }
    });
  }

  onSubmit(): void {
    if (this.tourForm.valid) {
      var tourData = this.prepareTourData();

      if (this.isEditMode && this.editingTourId) {
        this.updateTour(tourData);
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
      transportTimes: this.transportTimeComponent.getTransportTimes()
    };
  }

  createTour(tour: Tour): void {
    debugger;
    this.tourService.addTour(tour).subscribe({
      next: (createdTour) => {
        debugger;
        const transportTimes = this.transportTimeComponent.getTransportTimes();
        if (transportTimes.length > 0) {
          const transportTimeObservables = transportTimes.map(tt => {
            return this.tourService.addTransportTime(tour.id,tt);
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
      },
      error: (err) => {
        this.showMessage('Error creating tour: ' + err.message, 'error');
      }
    });
  }

  updateTour(tour: Tour): void {
    this.tourService.updateTour(tour).subscribe({
      next: (updatedTour) => {
        debugger;

        const currentTransportTimes = this.transportTimeComponent.getTransportTimes();
        const originalTransportTimes = this.transportTimes;

        const observables = [];

        // Add new transport times
        const output = currentTransportTimes
          .filter(tt => tt.Id === -1)
          .map(tt => {
            return this.tourService.addTransportTime(tour.id,tt);
          });
        observables.push(...output);

        // Update existing transport times
        const toUpdate = currentTransportTimes
          .filter(tt => tt.Id !== -1)
          .map(tt => {
            return this.tourService.updateTransportTime(tour.id,tt);
          });
        observables.push(...toUpdate);

        // Delete removed transport times
        const toDelete = originalTransportTimes
          .filter(ott => !currentTransportTimes.some(ctt => ctt.Id === ott.Id))
          .map(tt => this.tourService.deleteTransportTime(tour.id, tt.Id));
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
}