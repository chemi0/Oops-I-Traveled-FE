import { Component, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { TourExecutionService } from '../tour-execution.service';
import { Tour, TourStatus } from '../../tour-authoring/model/tour.model';
import { PagedResults } from 'src/app/shared/model/paged-results.model';
import { TourPurchaseTokenService } from '../../shopping-cart/services/tour-purchase-token.service';
import { ShoppingCartService } from '../../shopping-cart/services/shopping-cart.service';
import { MatSnackBar } from '@angular/material/snack-bar';
import { MatDialog } from '@angular/material/dialog';
import { StartTourDialogComponent } from '../start-tour-dialog/start-tour-dialog.component';
import { TourService } from '../../tour-authoring/tour-authoring.service';
@Component({
  selector: 'xp-available-tours',
  templateUrl: './available-tours.component.html',
  styleUrls: ['./available-tours.component.css']
})
export class AvailableToursComponent implements OnInit {
  tours: Tour[] = [];
  loading: boolean = false;
  displayedColumns: string[] = ['title', 'description', 'difficulty', 'status', 'price', 'actions'];

  private gradients = [
    'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
    'linear-gradient(135deg, #f093fb 0%, #f5576c 100%)',
    'linear-gradient(135deg, #4facfe 0%, #00f2fe 100%)',
    'linear-gradient(135deg, #43e97b 0%, #38f9d7 100%)',
    'linear-gradient(135deg, #fa709a 0%, #fee140 100%)',
    'linear-gradient(135deg, #a18cd1 0%, #fbc2eb 100%)',
    'linear-gradient(135deg, #ffecd2 0%, #fcb69f 100%)',
    'linear-gradient(135deg, #89f7fe 0%, #66a6ff 100%)',
    'linear-gradient(135deg, #fddb92 0%, #d1fdff 100%)',
    'linear-gradient(135deg, #c3cfe2 0%, #f5f7fa 100%)',
  ];
  
  hasValidTokenByTourId: Record<number, boolean> = {};
  checkingTokenByTourId: Record<number, boolean> = {};

  constructor(
    private service: TourExecutionService,
    private tourService: TourService,
    private router: Router,
    private tokenService: TourPurchaseTokenService,
    private shoppingCartService: ShoppingCartService,
    private snackBar: MatSnackBar,
    private dialog: MatDialog,
  ) {}

  ngOnInit(): void {
    this.checkForActiveTour();
  }

  // MODIFIED: Only redirect if there's an active tour IN PROGRESS (status 0)
  checkForActiveTour(): void {
    this.service.getActiveTourExecution().subscribe({
      next: (activeTour) => {
        // Only redirect if tour exists AND is still in progress (status 0)
        // Status: 0 = In Progress, 1 = Completed, 2 = Abandoned
        if (activeTour?.id && activeTour.status === 0) {
          console.log('Found active tour in progress, redirecting...');
          this.router.navigate(['/active-tour', activeTour.tourId]);
        } else {
          // No active tour or it's completed/abandoned - show available tours
          this.loadAvailableTours();
        }
      },
      error: () => {
        // No active tour - show available tours
        this.loadAvailableTours();
      }
    });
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
        
        this.checkTokensForTours(this.tours.map(t => t.id));
      },
      error: (err: any) => {
        console.error('Failed to load tours:', err);
        alert('Failed to load available tours');
        this.loading = false;
      }
    });
  }

  private checkTokensForTours(tourIds: number[]): void {
    tourIds.forEach((tourId) => {
      if (
        this.checkingTokenByTourId[tourId] ||
        this.hasValidTokenByTourId[tourId] !== undefined
      )
        return;

      this.checkingTokenByTourId[tourId] = true;
      this.tokenService.hasValidToken(tourId).subscribe({
        next: (has) => {
          this.hasValidTokenByTourId[tourId] = has;
          this.checkingTokenByTourId[tourId] = false;
        },
        error: () => {
          this.hasValidTokenByTourId[tourId] = false;
          this.checkingTokenByTourId[tourId] = false;
        },
      });
    });
  }

  hasValidToken(tourId: number): boolean {
    return this.hasValidTokenByTourId[tourId] === true;
  }

  startTour(tourId: number): void {
    if (confirm('Do you want to start this tour?')) {
      this.router.navigate(['/active-tour', tourId]);
    }
  }

  private openStartTourDialog(tour: Tour): void {
    const ref = this.dialog.open(StartTourDialogComponent, {
      width: '520px',
      data: { tour }
    });

    ref.afterClosed().subscribe(result => {
      if (result === 'start') {
        this.router.navigate(['/active-tour', tour.id]);
      }
    });
  }

  handleTourAction(tourId: number): void {
    if (this.hasValidToken(tourId)) {
      // this.startTour(tourId);
      this.tourService.getTourById(tourId).subscribe({
        next: (tour: Tour) => {
          this.openStartTourDialog(tour);
        },
        error: (err) => {
          console.error("Error loading tour!");
        }
      });
    } else {
      this.shoppingCartService.addToCart(tourId).subscribe({
        next: () => {
          this.snackBar.open('Tour added to cart!', 'Close', { duration: 3000 });
        },
        error: (err) => {
          console.error('Error adding tour to cart:', err);
          this.snackBar.open('Failed to add tour to cart.', 'Close', { duration: 3000 });
        }
      });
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

  getCardGradient(tour: Tour): string {
    const index = tour.id % this.gradients.length;
    return this.gradients[index];
  }
}