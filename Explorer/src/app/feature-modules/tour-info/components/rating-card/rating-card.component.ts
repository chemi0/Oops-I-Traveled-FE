import { Component, Input, Output, EventEmitter } from '@angular/core';
import { Rating } from '../../models/rating.model';

@Component({
  selector: 'app-rating-card',
  templateUrl: './rating-card.component.html',
  styleUrls: ['./rating-card.component.css']
})
export class RatingCardComponent {
  @Input() rating!: Rating;
  @Input() currentUserId!: number;

  /** Emits rating id when thumbs-up is clicked */
  @Output() thumbsUp = new EventEmitter<number>();
  @Output() removeThumbsUp = new EventEmitter<number>();
  /** Emits rating when edit is clicked */
  @Output() edit = new EventEmitter<Rating>();

  // ----- event methods -----

onThumbsUp(): void {
  if (this.rating.isThumbedUpByCurrentUser) {
    this.removeThumbsUp.emit(this.rating.id); // remove reaction
  } else {
    this.thumbsUp.emit(this.rating.id);       // add reaction
  }
}


  onEdit(): void {
    this.edit.emit(this.rating);
  }


  // ----- helper methods -----

  // Helper for displaying stars as an array
  getStarsArray(): number[] {
    return Array(this.rating.stars).fill(0);
  }

  // Format the creation date nicely
  getFormattedDate(): string {
    return new Date(this.rating.createdAt).toLocaleDateString();
  }

  get isOwner(): boolean {
    return this.rating.userId === this.currentUserId;
  }

}
