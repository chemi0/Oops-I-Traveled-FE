import { Component, OnInit } from '@angular/core';
import { TourService } from '../tour-authoring.service';
import { Bundle, BundleStatus } from '../model/bundle.model';
import { Tour, TourStatus } from '../model/tour.model';

@Component({
    selector: 'xp-bundles',
    templateUrl: './bundles.component.html',
    styleUrls: ['./bundles.component.css']
})
export class BundlesComponent implements OnInit {

    bundles: Bundle[] = [];
    publishedTours: Tour[] = [];
    showForm: boolean = false;
    editingBundle: Bundle | null = null;

    constructor(private service: TourService) { }

    ngOnInit(): void {
        this.getBundles();
        this.getPublishedTours();
    }

    getBundles(): void {
        this.service.getBundles().subscribe({
            next: (result: Bundle[]) => {
                this.bundles = result;
            }
        });
    }

    getPublishedTours(): void {
        this.service.getToursByCreator().subscribe({
            next: (result) => {
                this.publishedTours = result.results.filter(t => t.status === TourStatus.Published);
            }
        });
    }

    onAddBundle(): void {
        this.editingBundle = null;
        this.showForm = true;
    }

    onEditBundle(bundle: Bundle): void {
        this.editingBundle = bundle;
        this.showForm = true;
    }

    onDeleteBundle(id: number): void {
        if (confirm('Are you sure you want to delete this bundle?')) {
            this.service.deleteBundle(id).subscribe({
                next: () => {
                    this.getBundles();
                }
            });
        }
    }

    onPublishBundle(id: number): void {
        this.service.publishBundle(id).subscribe({
            next: () => {
                this.getBundles();
            },
            error: (err) => {
                alert('Failed to publish bundle. Ensure it has at least 2 published tours.');
            }
        });
    }

    onArchiveBundle(id: number): void {
        this.service.archiveBundle(id).subscribe({
            next: () => {
                this.getBundles();
            }
        });
    }

    onFormClose(): void {
        this.showForm = false;
        this.getBundles();
    }
}
