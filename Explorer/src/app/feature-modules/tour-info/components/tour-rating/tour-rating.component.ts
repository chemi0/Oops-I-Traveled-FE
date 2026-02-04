import { Component, OnInit } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { RatingService } from '../../services/rating.service'; // kolegin servis

@Component({
  selector: 'app-tour-rating',
  templateUrl: './tour-rating.component.html',
  styleUrls: ['./tour-rating.component.css'],
})export class TourRatingComponent implements OnInit {
  ratingForm!: FormGroup;
  tourExecutionId!: number;

  // trenutno izabrane zvezdice (za prikaz)
  currentStars = 0;

  constructor(
    private route: ActivatedRoute,
    private fb: FormBuilder,
    private router: Router,
    private ratingService: RatingService
  ) {}

  ngOnInit(): void {
    this.tourExecutionId = Number(this.route.snapshot.paramMap.get('id'));

    this.ratingForm = this.fb.group({
      rating: [null, [Validators.required, Validators.min(1), Validators.max(5)]],
      comment: ['', [Validators.maxLength(500)]],
    });
  }

  /** Set rating when a star is clicked */
  setStars(stars: number): void {
    this.ratingForm.get('rating')?.setValue(stars);
    this.currentStars = stars;
  }

  submit(): void {
    if (this.ratingForm.invalid) return;

    const payload = {
      tourExecutionId: this.tourExecutionId,
      stars: this.ratingForm.value.rating,
      comment: this.ratingForm.value.comment || '',
    };

    console.log('Sending payload:', payload);

    this.ratingService.create(payload as any).subscribe({
      next: (res) => {
        console.log('Rating submitted successfully', res);
        this.router.navigate(['/tour-details', this.tourExecutionId]);

      },
      error: (err) => {
        console.error('Full error:', err);
        const errorMessage = err.error?.error || 'Failed to submit rating';
        alert(errorMessage);
      },
    });
  }
}
