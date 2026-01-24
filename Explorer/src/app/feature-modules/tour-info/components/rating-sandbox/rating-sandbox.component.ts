import { Component } from '@angular/core';
import { Rating } from '../../models/rating.model';

@Component({
  selector: 'xp-rating-sandbox',
  templateUrl: './rating-sandbox.component.html',
  styleUrls: ['./rating-sandbox.component.css']
})
export class RatingSandboxComponent {

  currentUserId = 123;

  // Rating by the current user (editable)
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

  // Rating by another user (thumbs-up allowed)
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

  editingRating: Rating | null = null;

  startEdit(rating: Rating): void {
    this.editingRating = { ...rating }; // clone for safety
  }

  saveEdit(updated: Rating): void {
    // Replace in currentUserRating
    this.currentUserRating = { ...updated };
    this.editingRating = null;
  }

  cancelEdit(): void {
    this.editingRating = null;
  }

handleThumbsUp(ratingId: number): void {
  let target: Rating | undefined;
  if (this.currentUserRating.id === ratingId) target = this.currentUserRating;
  else if (this.otherUserRating.id === ratingId) target = this.otherUserRating;
  if (!target) return;

  target.isThumbedUpByCurrentUser = true;
  target.thumbsUpCount += 1;
}

handleRemoveThumbsUp(ratingId: number): void {
  let target: Rating | undefined;
  if (this.currentUserRating.id === ratingId) target = this.currentUserRating;
  else if (this.otherUserRating.id === ratingId) target = this.otherUserRating;
  if (!target) return;

  target.isThumbedUpByCurrentUser = false;
  target.thumbsUpCount -= 1;
}

}
