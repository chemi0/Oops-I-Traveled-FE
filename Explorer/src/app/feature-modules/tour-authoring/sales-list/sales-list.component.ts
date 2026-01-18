import { Component, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { MatSnackBar } from '@angular/material/snack-bar';
import { TourService } from '../tour-authoring.service';
import { TourSale } from '../model/tour-sale.model';
import { Tour } from '../model/tour.model';

@Component({
  selector: 'xp-sales-list',
  templateUrl: './sales-list.component.html',
  styleUrls: ['./sales-list.component.css']
})
export class SalesListComponent implements OnInit {
  sales: TourSale[] = [];
  tours: Tour[] = [];
  displayColumns: string[] = ['name', 'tours', 'startDate', 'endDate', 'discount', 'actions'];
  isLoading = false;

  constructor(
    private tourService: TourService,
    private router: Router,
    private snackBar: MatSnackBar
  ) {}

  ngOnInit(): void {
    this.loadSales();
    this.loadTours();
  }

  loadSales(): void {
    this.isLoading = true;
    this.tourService.getSales().subscribe({
      next: (result) => {
        this.sales = result.results;
        this.isLoading = false;
      },
      error: (err) => {
        this.showMessage('Error loading sales: ' + err.message, 'error');
        this.isLoading = false;
      }
    });
  }

  loadTours(): void {
    this.tourService.getToursByCreator().subscribe({
      next: (result) => {
        this.tours = result.results;
      },
      error: (err) => {
        console.error('Error loading tours:', err);
      }
    });
  }

  getTourNames(tourIds: number[]): string {
    if (!this.tours || this.tours.length === 0) {
      return 'Loading...';
    }
    const tourNames = tourIds.map(id => {
      const tour = this.tours.find(t => t.id === id);
      return tour ? tour.title : `Tour #${id}`;
    });
    return tourNames.join(', ');
  }

  createSale(): void {
    this.router.navigate(['/sale-form']);
  }

  editSale(sale: TourSale): void {
    this.router.navigate(['/sale-form', sale.id]);
  }

  deleteSale(id: number): void {
    if (confirm('Are you sure you want to delete this sale?')) {
      this.tourService.deleteSale(id).subscribe({
        next: () => {
          this.sales = this.sales.filter(s => s.id !== id);
          this.showMessage('Sale deleted successfully!', 'success');
        },
        error: (err) => {
          this.showMessage('Error deleting sale: ' + err.message, 'error');
        }
      });
    }
  }

  formatDate(date: Date): string {
    return new Date(date).toLocaleDateString();
  }

  showMessage(message: string, type: 'success' | 'error'): void {
    this.snackBar.open(message, 'Close', {
      duration: 3000,
      panelClass: type === 'success' ? 'success-snackbar' : 'error-snackbar'
    });
  }
}
