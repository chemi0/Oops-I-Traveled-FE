import { Component, Input, Output, EventEmitter } from '@angular/core';
import { Rating } from '../../models/rating.model';

@Component({
  selector: 'app-rating-list',
  templateUrl: './rating-list.component.html',
  styleUrls: ['./rating-list.component.css']
})
export class RatingListComponent {

  /** List of ratings to display */
  @Input() ratings: Rating[] = [];

  /** Current user ID (for edit permission) */
  @Input() currentUserId!: number;

  /** Emits when a rating enters edit mode */
  @Output() edit = new EventEmitter<Rating>();

  /** Emits when thumbs-up is clicked */
  @Output() thumbsUp = new EventEmitter<number>();

  /** Emits when thumbs-up removal is clicked */
  @Output() removeThumbsUp = new EventEmitter<number>();

  /** Emits when a rating is saved */
  @Output() save = new EventEmitter<Rating>();

  /** Emits when editing is cancelled */
  @Output() cancel = new EventEmitter<void>();

  /** Currently editing rating */
  editingRating: Rating | null = null;

  // --- Event handlers ---

  startEdit(rating: Rating) {
    if (rating.userId === this.currentUserId) {
      this.editingRating = { ...rating }; // clone for safety
      this.edit.emit(rating);
    }
  }

  saveEdit(updated: Rating) {
    this.editingRating = null;
    this.save.emit(updated);
  }

  cancelEdit() {
    this.editingRating = null;
    this.cancel.emit();
  }

  onThumbsUp(ratingId: number) {
    this.thumbsUp.emit(ratingId);
  }

  onRemoveThumbsUp(ratingId: number) {
    this.removeThumbsUp.emit(ratingId);
  }
}
