import { Component, Input, OnInit,} from '@angular/core';
import { Rating } from '../../models/rating.model';
import { RatingService } from '../../services/rating.service';
import { catchError, finalize, of } from 'rxjs';
import { AuthService } from 'src/app/infrastructure/auth/auth.service';

@Component({
  selector: 'app-rating-panel',
  templateUrl: './rating-panel.component.html',
  styleUrls: ['./rating-panel.component.css']
})
export class RatingPanelComponent implements OnInit {


  
  @Input() tourId!: number;
  currentUserId!: number;

  ratings: Rating[] = [];
  editingRating: Rating | null = null;
  loading = false;
  error: string | null = null;

  constructor(
    private ratingService: RatingService,
    private authService: AuthService
  ) {}

  ngOnInit(): void {
    this.fetchRatings();
    this.authService.user$.subscribe(user => {
      this.currentUserId = user.id;
    });
  }


  fetchRatings(): void {
    this.loading = true;
    this.ratingService.getByTour(this.tourId, 0, 1000)
      .pipe(
        catchError(() => {
          this.error = 'Failed to load ratings';
          return of([]);
        }),
        finalize(() => this.loading = false)
      )
      .subscribe((ratings: Rating[]) => {
        this.ratings = ratings;
      });
  }

  // ---------------------
  // Editing
  // ---------------------
  startEdit(rating: Rating): void {
    if (rating.userId === this.currentUserId) {
      this.editingRating = { ...rating };
    }
  }

  saveEdit(updated: Rating): void {
    if (!this.editingRating) return;

    const index = this.ratings.findIndex(r => r.id === updated.id);
    if (index < 0) return;

    // Optimistic update
    this.ratings[index] = { ...updated };
    this.editingRating = null;

    this.ratingService.update(updated).pipe(
      catchError(() => {
        // rollback on failure
        this.fetchRatings();
        return of(null);
      })
    ).subscribe();
  }

  cancelEdit(): void {
    this.editingRating = null;
  }

  onThumbsUp(ratingId: number): void {
    const rating = this.ratings.find(r => r.id === ratingId);
    if (!rating || rating.isThumbedUpByCurrentUser) return;

    this.toggleThumbsUp(rating);
  }
  
  onRemoveThumbsUp(ratingId: number): void {
    const rating = this.ratings.find(r => r.id === ratingId);
    if (!rating || !rating.isThumbedUpByCurrentUser) return;
    this.toggleThumbsUp(rating);
  }

  // ---------------------
  // Thumbs up / down
  // ---------------------
  toggleThumbsUp(rating: Rating): void {
    if (rating.userId === this.currentUserId) return; // cannot react to own

    const currentlyUp = rating.isThumbedUpByCurrentUser;
    const action = currentlyUp
      ? this.ratingService.removeThumbsUp(rating.id)
      : this.ratingService.addThumbsUp(rating.id);

    // Optimistic update
    rating.isThumbedUpByCurrentUser = !currentlyUp;
    rating.thumbsUpCount += currentlyUp ? -1 : 1;

    action.pipe(
      catchError(() => {
        // rollback on failure
        rating.isThumbedUpByCurrentUser = currentlyUp;
        rating.thumbsUpCount += currentlyUp ? 1 : -1;
        return of(null);
      })
    ).subscribe();
  }
}
