import { Component, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, FormArray, Validators } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { BundlesService } from '../feature-modules/tour-authoring/services/bundles.service';
import { TourService } from '../feature-modules/tour-authoring/tour-authoring.service';
import { Tour } from '../feature-modules/tour-authoring/model/tour.model';

@Component({
  selector: 'xp-bundle-form',
  templateUrl: './bundle-form.component.html',
  styleUrls: ['./bundle-form.component.css']
})
export class BundleFormComponent implements OnInit {
  bundleForm!: FormGroup;
  tours: Tour[] = [];
  bundleId?: number;
  isEdit = false;

  constructor(
    private fb: FormBuilder,
    public router: Router,
    private route: ActivatedRoute,
    private bundlesService: BundlesService,
    private toursService: TourService
  ) {}

  ngOnInit(): void {
    this.bundleForm = this.fb.group({
      name: ['', Validators.required],
      price: [0, [Validators.min(0)]],
      tourIds: this.fb.array([])
    });

    this.bundleId = Number(this.route.snapshot.paramMap.get('id'));
    this.isEdit = !!this.bundleId;

    // Load tours
    this.toursService.getToursByCreator().subscribe(paged => {
      this.tours = paged.results;
      // Ako je create, inicijalno automatski izračunata cena
      if (!this.isEdit) {
        this.updatePrice();
      }
    });

    // Ako je edit, load bundle i popuni formu
    if (this.isEdit && this.bundleId) {
      this.bundlesService.getBundle(this.bundleId).subscribe(bundle => {
        this.bundleForm.patchValue({
          name: bundle.name,
          price: bundle.price
        });

        const tourIdsFormArray = this.bundleForm.get('tourIds') as FormArray;
        bundle.tours.forEach(t => tourIdsFormArray.push(this.fb.control(t.id)));
      });
    }
  }

  get tourIdsFormArray(): FormArray {
    return this.bundleForm.get('tourIds') as FormArray;
  }

  onCheckboxChange(event: any) {
    const tourId = Number(event.target.value);

    if (event.target.checked) {
      this.tourIdsFormArray.push(this.fb.control(tourId));
    } else {
      const index = this.tourIdsFormArray.controls.findIndex(x => x.value === tourId);
      if (index >= 0) this.tourIdsFormArray.removeAt(index);
    }

    this.updatePrice();
  }

  updatePrice() {
    const selectedTours = this.tours.filter(t => this.tourIdsFormArray.value.includes(t.id));
    const autoPrice = selectedTours.reduce((sum, t) => sum + t.price, 0);

    // Ako je create ili cena je 0, automatski popuni
    if (!this.isEdit || this.bundleForm.get('price')?.value === 0) {
      this.bundleForm.patchValue({ price: autoPrice });
    }
  }

  submit() {
    if (this.bundleForm.invalid) return;

    const formValue = this.bundleForm.value;
    const payload = {
      name: formValue.name,
      price: formValue.price,
      tourIds: formValue.tourIds
    };

    if (this.isEdit && this.bundleId) {
      this.bundlesService.updateBundle(this.bundleId, payload).subscribe(() => {
        this.router.navigate(['/my-bundles']);
      });
    } else {
      this.bundlesService.createBundle(payload).subscribe(() => {
        this.router.navigate(['/my-bundles']);
      });
    }
  }
}
