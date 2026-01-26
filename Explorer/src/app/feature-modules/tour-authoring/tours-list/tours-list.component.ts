import { Component, OnInit } from '@angular/core';
import { MatSnackBar, MatSnackBarModule } from '@angular/material/snack-bar';
import { Router } from '@angular/router';
import { Tour, TourStatus } from '../model/tour.model';
import { TourService } from '../tour-authoring.service';

@Component({
  selector: 'xp-tours-list',
  templateUrl: './tours-list.component.html',
  styleUrls: ['./tours-list.component.css'],
})
export class ToursListComponent implements OnInit {
  tours: Tour[] = [];

  tourStatuses = Object.values(TourStatus);
  difficultyLevels = [1, 2, 3, 4, 5];
  displayColumns: string[] = ['title', 'description', 'difficulty', 'status', 'price', 'tags', 'actions'];

  constructor(
    private tourService: TourService,
    private snackBar: MatSnackBar,
    private router: Router
  ) {
  }

  ngOnInit(): void {
    this.loadTours();
  }

  loadTours(): void {
    this.tourService.getToursByCreator().subscribe({
      next: (result) => {
        this.tours = result.results;
      },
      error: (err) => {
        this.showMessage('Error loading tours: ' + err.message, 'error');
      }
    });
  }

  viewTour(tour: Tour): void {
    this.router.navigate(['/tour-details', tour.id]);
  }

  editTour(tour: Tour): void {
    this.router.navigate(['/tour', tour.id]);
  }

  deleteTour(id: number): void {
    if (confirm('Are you sure you want to delete this tour?')) {
      this.tourService.deleteTour(id).subscribe({
        next: () => {
          this.tours = this.tours.filter(t => t.id !== id);
          this.showMessage('Tour deleted successfully!', 'success');
        },
        error: (err) => {
          this.showMessage('Error deleting tour: ' + err.message, 'error');
        }
      });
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

  getStatusLabel(status: TourStatus): string {
    switch (status) {
      case TourStatus.Draft:
        return 'Draft';
      case TourStatus.Published:
        return 'Published';
      case TourStatus.Archived:
        return 'Archived';
      default:
        return 'Unknown';
    }
  }
}