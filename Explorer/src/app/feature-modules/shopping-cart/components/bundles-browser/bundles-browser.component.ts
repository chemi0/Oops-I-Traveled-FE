import { Component, OnInit } from '@angular/core';
import { Bundle } from '../../../tour-authoring/model/bundle.model';
import { BundleService } from '../../services/bundle.service';
import { ShoppingCartService } from '../../services/shopping-cart.service';
import { MatSnackBar } from '@angular/material/snack-bar';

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
        private snackBar: MatSnackBar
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
        this.cartService.addBundleToCart(bundle.id!).subscribe({
            next: () => {
                this.snackBar.open('Bundle added to cart!', 'Close', { duration: 3000 });
            },
            error: () => {
                this.snackBar.open('Failed to add bundle to cart.', 'Close', { duration: 3000 });
            }
        });
    }
}
