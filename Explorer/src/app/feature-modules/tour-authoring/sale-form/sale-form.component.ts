import { Component, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { MatSnackBar } from '@angular/material/snack-bar';
import { TourService } from '../tour-authoring.service';
import { TourSale } from '../model/tour-sale.model';
import { Tour, TourStatus } from '../model/tour.model';
import { AuthService } from 'src/app/infrastructure/auth/auth.service';

@Component({
  selector: 'xp-sale-form',
  templateUrl: './sale-form.component.html',
  styleUrls: ['./sale-form.component.css']
})
export class SaleFormComponent implements OnInit {
  saleForm: FormGroup;
  tours: Tour[] = [];
  isEditMode = false;
  saleId?: number;
  isLoading = false;
  minDate: Date;
  maxDate: Date;

  constructor(
    private fb: FormBuilder,
    private tourService: TourService,
    private authService: AuthService,
    private route: ActivatedRoute,
    private router: Router,
    private snackBar: MatSnackBar
  ) {
    this.minDate = new Date();
    this.maxDate = new Date();
    this.maxDate.setDate(this.maxDate.getDate() + 365); // Max 1 year ahead

    this.saleForm = this.fb.group({
      name: ['', [Validators.required, Validators.minLength(3)]],
      tourIds: [[], Validators.required],
      startDate: [new Date(), Validators.required],
      endDate: ['', Validators.required],
      discountPercentage: [0, [Validators.required, Validators.min(1), Validators.max(100)]]
    });
  }

  ngOnInit(): void {
    this.loadTours();
    
    this.route.params.subscribe(params => {
      const id = params['id'];
      if (id) {
        this.isEditMode = true;
        this.saleId = +id;
        this.loadSale(this.saleId);
      }
    });

    // Update maxDate when startDate changes
    this.saleForm.get('startDate')?.valueChanges.subscribe(startDate => {
      if (startDate) {
        const maxEndDate = new Date(startDate);
        maxEndDate.setDate(maxEndDate.getDate() + 14); // Max 2 weeks
        this.maxDate = maxEndDate;

        // Reset endDate if it's beyond the new max
        const currentEndDate = this.saleForm.get('endDate')?.value;
        if (currentEndDate && new Date(currentEndDate) > maxEndDate) {
          this.saleForm.patchValue({ endDate: '' });
        }
      }
    });
  }

  loadTours(): void {
    this.tourService.getToursByCreator().subscribe({
      next: (result) => {
        // Only show published and archived tours for sales
        this.tours = result.results.filter(t => 
          t.status === TourStatus.Published || t.status === TourStatus.Archived
        );
      },
      error: (err) => {
        this.showMessage('Error loading tours: ' + err.message, 'error');
      }
    });
  }

  loadSale(id: number): void {
    this.isLoading = true;
    this.tourService.getSaleById(id).subscribe({
      next: (sale) => {
        this.saleForm.patchValue({
          name: sale.name,
          tourIds: sale.tourIds,
          startDate: new Date(sale.startDate),
          endDate: new Date(sale.endDate),
          discountPercentage: sale.discountPercentage
        });
        this.isLoading = false;
      },
      error: (err) => {
        this.showMessage('Error loading sale: ' + err.message, 'error');
        this.isLoading = false;
      }
    });
  }

  onSubmit(): void {
    if (this.saleForm.valid) {
      const formValue = this.saleForm.value;
      
      // Validate date range
      const startDate = new Date(formValue.startDate);
      const endDate = new Date(formValue.endDate);
      const diffTime = Math.abs(endDate.getTime() - startDate.getTime());
      const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));

      if (diffDays > 14) {
        this.showMessage('Sale period cannot exceed 2 weeks!', 'error');
        return;
      }

      if (endDate < startDate) {
        this.showMessage('End date must be after start date!', 'error');
        return;
      }

      const saleData: TourSale = {
        id: this.saleId || 0,
        authorId: this.authService.currentUser.id,
        name: formValue.name,
        tourIds: formValue.tourIds,
        startDate: formValue.startDate,
        endDate: formValue.endDate,
        discountPercentage: formValue.discountPercentage
      };

      if (this.isEditMode && this.saleId) {
        this.updateSale(saleData);
      } else {
        this.createSale(saleData);
      }
    } else {
      this.showMessage('Please fill in all required fields correctly', 'error');
    }
  }

  createSale(sale: TourSale): void {
    this.isLoading = true;
    this.tourService.createSale(sale).subscribe({
      next: () => {
        this.showMessage('Sale created successfully!', 'success');
        this.router.navigate(['/sales']);
      },
      error: (err) => {
        this.showMessage('Error creating sale: ' + err.message, 'error');
        this.isLoading = false;
      }
    });
  }

  updateSale(sale: TourSale): void {
    this.isLoading = true;
    this.tourService.updateSale(sale).subscribe({
      next: () => {
        this.showMessage('Sale updated successfully!', 'success');
        this.router.navigate(['/sales']);
      },
      error: (err) => {
        this.showMessage('Error updating sale: ' + err.message, 'error');
        this.isLoading = false;
      }
    });
  }

  cancel(): void {
    this.router.navigate(['/sales']);
  }

  showMessage(message: string, type: 'success' | 'error'): void {
    this.snackBar.open(message, 'Close', {
      duration: 3000,
      panelClass: type === 'success' ? 'success-snackbar' : 'error-snackbar'
    });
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
