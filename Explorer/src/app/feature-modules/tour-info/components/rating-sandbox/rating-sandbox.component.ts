import { Component } from '@angular/core';
import { Rating } from '../../models/rating.model';

@Component({
  selector: 'app-rating-sandbox',
  templateUrl: './rating-sandbox.component.html',
  styleUrls: ['./rating-sandbox.component.css']
})
export class RatingSandboxComponent {
  usePanel = false; // <-- toggle switch state
  tourId = 5;

  currentUserId = 123;

  // Ratings by multiple users
  currentUserRating: Rating = {
    id: 1,
    userId: 123,
    tourExecutionId: 456,
    stars: 5,
    comment: 'Amazing tour, highly recommended!',
    completedPercentage: 100,
    thumbsUpCount: 42,
    isThumbedUpByCurrentUser: false,
    isLocalGuide: true,
    createdAt: new Date().toISOString()
  };

  otherUserRating: Rating = {
    id: 2,
    userId: 124,
    tourExecutionId: 456,
    stars: 4,
    comment: 'Very good, but room for improvement.',
    completedPercentage: 80,
    thumbsUpCount: 3,
    isThumbedUpByCurrentUser: false,
    isLocalGuide: false,
    createdAt: new Date().toISOString()
  };

  // Simulated list of ratings for the list view
  ratings: Rating[] = [
    this.currentUserRating,
    this.otherUserRating,
    {
      id: 3,
      userId: 125,
      tourExecutionId: 456,
      stars: 3,
      comment: 'It was okay, nothing special.',
      completedPercentage: 70,
      thumbsUpCount: 1,
      isThumbedUpByCurrentUser: false,
      isLocalGuide: false,
      createdAt: new Date().toISOString()
    },
    {
      id: 4,
      userId: 126,
      tourExecutionId: 456,
      stars: 5,
      comment: 'Best tour I have ever taken!',
      completedPercentage: 100,
      thumbsUpCount: 10,
      isThumbedUpByCurrentUser: false,
      isLocalGuide: true,
      createdAt: new Date().toISOString()
    },
    {
      id: 5,
      userId: 127,
      tourExecutionId: 456,
      stars: 4,
      comment: 'Good, but a bit rushed.',
      completedPercentage: 90,
      thumbsUpCount: 2,
      isThumbedUpByCurrentUser: false,
      isLocalGuide: false,
      createdAt: new Date().toISOString()
    }
  ];

  editingRating: Rating | null = null;

  startEdit(rating: Rating): void {
    if (rating.userId === this.currentUserId) {
      this.editingRating = { ...rating }; // clone for safety
    }
  }

  saveEdit(updated: Rating): void {
    const index = this.ratings.findIndex(r => r.id === updated.id);
    if (index >= 0) this.ratings[index] = { ...updated };
    this.editingRating = null;
  }

  cancelEdit(): void {
    this.editingRating = null;
  }

  handleThumbsUp(ratingId: number): void {
    const rating = this.ratings.find(r => r.id === ratingId);
    if (!rating || rating.isThumbedUpByCurrentUser) return;

    rating.isThumbedUpByCurrentUser = true;
    rating.thumbsUpCount += 1;
  }

  handleRemoveThumbsUp(ratingId: number): void {
    const rating = this.ratings.find(r => r.id === ratingId);
    if (!rating || !rating.isThumbedUpByCurrentUser) return;

    rating.isThumbedUpByCurrentUser = false;
    rating.thumbsUpCount -= 1;
  }

}
