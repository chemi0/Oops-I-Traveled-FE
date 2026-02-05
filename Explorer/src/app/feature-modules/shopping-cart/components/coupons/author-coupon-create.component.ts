import { Component, OnInit } from '@angular/core';
import { FormBuilder, Validators } from '@angular/forms';
import { AuthorCouponService } from '../../services/author-coupon.service';
import { AuthorTourLite, CreateCouponRequest } from '../../models/coupon.model';

@Component({
  selector: 'app-author-coupon-create',
  templateUrl: './author-coupon-create.component.html',
  styleUrls: ['./author-coupon-create.component.css'],
})
export class AuthorCouponCreateComponent implements OnInit {
  tours: AuthorTourLite[] = [];
  loading = false;
  error: string | null = null;
  success: string | null = null;

  form = this.fb.group({
    applyToAll: [true],
    tourId: [null as number | null],
    code: ['', [Validators.required, Validators.minLength(8), Validators.maxLength(8)]],
    percentage: [10, [Validators.required, Validators.min(1), Validators.max(100)]],
    validTo: [''], // HTML date string "YYYY-MM-DD" (opciono)
  });

  constructor(private fb: FormBuilder, private svc: AuthorCouponService) {}

  ngOnInit(): void {
    this.form.patchValue({ code: this.svc.generateCode(8) });

    // učitaj ture (za dropdown)
    this.svc.getMyTours().subscribe({
      next: (t) => (this.tours = t ?? []),
      error: () => (this.tours = []),
    });

    // kad je applyToAll=true -> tourId null
    this.form.get('applyToAll')?.valueChanges.subscribe((all) => {
      if (all) this.form.patchValue({ tourId: null });
    });
  }

  regenerate(): void {
    this.form.patchValue({ code: this.svc.generateCode(8) });
  }

  submit(): void {
    this.error = null;
    this.success = null;

    if (this.form.invalid) {
      this.error = 'Please fill all required fields correctly.';
      return;
    }

    const applyToAll = !!this.form.value.applyToAll;
    const tourId = applyToAll ? null : (this.form.value.tourId ?? null);

    if (!applyToAll && !tourId) {
      this.error = 'Select a tour or choose "All my tours".';
      return;
    }

    const validToStr = (this.form.value.validTo || '').trim();
    const validToUtc = validToStr ? new Date(validToStr + 'T23:59:59Z').toISOString() : null;

    const req: CreateCouponRequest = {
      code: (this.form.value.code || '').trim().toUpperCase(),
      percentage: Number(this.form.value.percentage),
      validToUtc,
      tourId,
    };

    this.loading = true;
    this.svc.createCoupon(req).subscribe({
      next: (created) => {
        this.loading = false;
        this.success = `Coupon created: ${created.code}`;
        this.form.patchValue({ code: this.svc.generateCode(8) });
      },
      error: (err) => {
        this.loading = false;
        this.error = err?.error?.detail || 'Failed to create coupon.';
      },
    });
  }
}
