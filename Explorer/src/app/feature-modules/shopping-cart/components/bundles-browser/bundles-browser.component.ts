import { Component, OnInit } from '@angular/core';
import { Bundle } from '../../../tour-authoring/model/bundle.model';
import { BundleService } from '../../services/bundle.service';
import { ShoppingCartService } from '../../services/shopping-cart.service';
import { MatSnackBar } from '@angular/material/snack-bar';
import { MatDialog } from '@angular/material/dialog';
import { TourService } from '../../../tour-authoring/tour-authoring.service';
import { forkJoin } from 'rxjs';
import { BundleConfirmationDialogComponent } from '../bundle-confirmation-dialog/bundle-confirmation-dialog.component';

@Component({
    selector: 'xp-bundles-browser',
    templateUrl: './bundles-browser.component.html',
    styleUrls: ['./bundles-browser.component.css']
})
export class BundlesBrowserComponent implements OnInit {

    bundles: Bundle[] = [];
    isLoading: boolean = true;

    constructor(
        private bundleService: BundleService,
        private cartService: ShoppingCartService,
        private snackBar: MatSnackBar,
        private dialog: MatDialog,
        private tourService: TourService
    ) { }

    ngOnInit(): void {
        this.loadBundles();
    }

    loadBundles(): void {
        this.isLoading = true;
        this.bundleService.getPublishedBundles().subscribe({
            next: (result) => {
                this.bundles = result;
                this.isLoading = false;
            },
            error: () => {
                this.isLoading = false;
            }
        });
    }

    addToCart(bundle: Bundle): void {
        // Učitaj nazive tura
        const tourRequests = bundle.tourIds.map(id => this.tourService.getTourById(id));
        
        forkJoin(tourRequests).subscribe({
            next: (tours) => {
                const tourNames = tours.map(tour => tour.title);
                
                // Otvori Material Dialog za potvrdu
                const dialogRef = this.dialog.open(BundleConfirmationDialogComponent, {
                    width: '500px',
                    data: {
                        bundleName: bundle.name,
                        tourNames: tourNames
                    }
                });
                
                dialogRef.afterClosed().subscribe(confirmed => {
                    if (confirmed) {
                        this.cartService.addBundleToCart(bundle.id!).subscribe({
                            next: () => {
                                this.snackBar.open('Bundle added to cart!', 'Close', { duration: 3000 });
                            },
                            error: () => {
                                this.snackBar.open('Failed to add bundle to cart.', 'Close', { duration: 3000 });
                            }
                        });
                    }
                });
            },
            error: () => {
                this.snackBar.open('Failed to load tour details.', 'Close', { duration: 3000 });
            }
        });
    }
}
