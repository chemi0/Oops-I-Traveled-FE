import { Component } from '@angular/core';
import { Rating } from '../../models/rating.model';

@Component({
  selector: 'xp-rating-sandbox',
  templateUrl: './rating-sandbox.component.html',
  styleUrls: ['./rating-sandbox.component.css']
})
export class RatingSandboxComponent {
  // Mock single rating
  mockRating: Rating = {
    id: 1,
    userId: 123,
    tourExecutionId: 456,
    stars: 5,
    comment: 'Amazing tour, highly recommended!',
    completedPercentage: 100,
    thumbsUpCount: 42,
    createdAt: new Date().toISOString()
  };

  // Mock list of ratings (optional)
  mockRatings: Rating[] = [
    this.mockRating,
    {
      ...this.mockRating,
      id: 2,
      userId: 124,
      stars: 4,
      comment: 'Very good, but room for improvement.'
    },
    {
      ...this.mockRating,
      id: 3,
      userId: 125,
      stars: 3,
      comment: 'It was okay.'
    }
  ];
}