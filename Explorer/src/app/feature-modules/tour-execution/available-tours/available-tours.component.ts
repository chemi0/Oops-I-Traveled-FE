import { Component, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { TourExecutionService } from '../tour-execution.service';
import { Tour, TourStatus } from '../../tour-authoring/model/tour.model';
import { PagedResults } from 'src/app/shared/model/paged-results.model';

@Component({
  selector: 'xp-available-tours',
  templateUrl: './available-tours.component.html',
  styleUrls: ['./available-tours.component.css']
})
export class AvailableToursComponent implements OnInit {
  tours: Tour[] = [];
  loading: boolean = false;
  displayedColumns: string[] = ['title', 'description', 'difficulty', 'status', 'price', 'actions'];

  constructor(
    private service: TourExecutionService,
    private router: Router
  ) {}

  ngOnInit(): void {
    this.loadAvailableTours();
  }

  loadAvailableTours(): void {
    this.loading = true;
    this.service.getAvailableTours().subscribe({
      next: (result: PagedResults<Tour>) => {
        // Filter to show only Published (1) and Archived (2) tours
        this.tours = result.results.filter(
          tour => tour.status === TourStatus.Published || tour.status === TourStatus.Archived
        );
        this.loading = false;
      },
      error: (err: any) => {
        console.error('Failed to load tours:', err);
        alert('Failed to load available tours');
        this.loading = false;
      }
    });
  }

  startTour(tourId: number): void {
    if (confirm('Do you want to start this tour?')) {
      this.router.navigate(['/active-tour', tourId]);
    }
  }

  getDifficultyText(difficulty: number): string {
    const stars = '★'.repeat(difficulty) + '☆'.repeat(5 - difficulty);
    return stars;
  }

  getStatusText(status: TourStatus): string {
    switch (status) {
      case TourStatus.Published:
        return 'Published';
      case TourStatus.Archived:
        return 'Archived';
      default:
        return 'Unknown';
    }
  }

  getStatusClass(status: TourStatus): string {
    switch (status) {
      case TourStatus.Published:
        return 'status-published';
      case TourStatus.Archived:
        return 'status-archived';
      default:
        return '';
    }
  }
}
