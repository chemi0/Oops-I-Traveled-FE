import { Component, Input, OnInit, Output, EventEmitter, OnChanges, SimpleChanges } from '@angular/core';
import { FormControl, FormGroup, Validators } from '@angular/forms';
import { TourService } from '../tour-authoring.service';
import { Bundle, BundleCreation } from '../model/bundle.model';
import { Tour } from '../model/tour.model';

@Component({
    selector: 'xp-bundle-form',
    templateUrl: './bundle-form.component.html',
    styleUrls: ['./bundle-form.component.css']
})
export class BundleFormComponent implements OnInit, OnChanges {

    @Input() bundle: Bundle | null = null;
    @Input() tours: Tour[] = [];
    @Output() onClose = new EventEmitter<void>();

    bundleForm = new FormGroup({
        name: new FormControl('', [Validators.required]),
        price: new FormControl(0, [Validators.required, Validators.min(0)]),
    });

    selectedTourIds: number[] = [];
    totalTourPrice: number = 0;

    constructor(private service: TourService) { }

    ngOnInit(): void {
    }

    ngOnChanges(changes: SimpleChanges): void {
        if (changes['bundle'] && this.bundle) {
            this.bundleForm.patchValue({
                name: this.bundle.name,
                price: this.bundle.price
            });
            this.selectedTourIds = [...this.bundle.tourIds];
        } else {
            this.bundleForm.reset();
            this.selectedTourIds = [];
        }
        this.calculateTotalPrice();
    }

    toggleTour(tourId: number): void {
        const index = this.selectedTourIds.indexOf(tourId);
        if (index > -1) {
            this.selectedTourIds.splice(index, 1);
        } else {
            this.selectedTourIds.push(tourId);
        }
        this.calculateTotalPrice();
    }

    calculateTotalPrice(): void {
        this.totalTourPrice = this.tours
            .filter(t => this.selectedTourIds.includes(t.id!))
            .reduce((sum, t) => sum + (t.price || 0), 0);
    }

    submit(): void {
        if (this.bundleForm.invalid || this.selectedTourIds.length === 0) {
            alert('Please fill all fields and select at least one tour.');
            return;
        }

        const bundleData: BundleCreation = {
            name: this.bundleForm.value.name || '',
            price: this.bundleForm.value.price || 0,
            tourIds: this.selectedTourIds
        };

        if (this.bundle) {
            this.service.updateBundle(this.bundle.id!, bundleData).subscribe({
                next: () => this.onClose.emit()
            });
        } else {
            this.service.createBundle(bundleData).subscribe({
                next: () => this.onClose.emit()
            });
        }
    }

    cancel(): void {
        this.onClose.emit();
    }
}
