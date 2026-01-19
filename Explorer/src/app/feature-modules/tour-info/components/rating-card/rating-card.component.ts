import { Component, Input } from '@angular/core';
import { Rating } from '../../models/rating.model';

@Component({
  selector: 'app-rating-card',
  templateUrl: './rating-card.component.html',
  styleUrls: ['./rating-card.component.css']
})
export class RatingCardComponent {
  @Input() rating!: Rating;

  // Helper for displaying stars as an array
  getStarsArray(): number[] {
    return Array(this.rating.stars).fill(0);
  }

  // Format the creation date nicely
  getFormattedDate(): string {
    return new Date(this.rating.createdAt).toLocaleDateString();
  }
}
