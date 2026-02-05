import { Component, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { TourExecutionService } from '../tour-execution.service';
import { Tour, TourStatus } from '../../tour-authoring/model/tour.model';
import { PagedResults } from 'src/app/shared/model/paged-results.model';
import { TourPurchaseTokenService } from '../../shopping-cart/services/tour-purchase-token.service';
import { MatDialog } from '@angular/material/dialog';
import { StartTourDialogComponent } from '../start-tour-dialog/start-tour-dialog.component';
import { ShoppingCartService } from '../../shopping-cart/services/shopping-cart.service';

@Component({
  selector: 'xp-available-tours',
  templateUrl: './available-tours.component.html',
  styleUrls: ['./available-tours.component.css']
})
export class AvailableToursComponent implements OnInit {
  tours: Tour[] = [];
  loading: boolean = false;
  displayedColumns: string[] = ['title', 'description', 'difficulty', 'status', 'price', 'actions'];
  
  hasValidTokenByTourId: Record<number, boolean> = {};
  checkingTokenByTourId: Record<number, boolean> = {};

  constructor(
    private service: TourExecutionService,
    private router: Router,
    private tokenService: TourPurchaseTokenService,
    private shoppingCartService: ShoppingCartService,
    private dialog: MatDialog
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


  handleTourAction(tour : Tour): void {
    if (this.hasValidToken(tour.id)) {
      this.openStartTourDialog(tour);
    } else {
      this.shoppingCartService.addToCart(tour.id).subscribe({
        next: (cart) => {
          console.log('Tour added to cart:', cart);
          this.router.navigate(['/shopping-cart']);
        },
        error: (err) => {
          console.error('Error adding tour to cart:', err);
          this.router.navigate(['/shopping-cart']);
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
}