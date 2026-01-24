import { Component, Input, Output, EventEmitter, OnInit } from '@angular/core';
import { Rating } from '../../models/rating.model';

@Component({
  selector: 'xp-rating-edit',
  templateUrl: './rating-edit.component.html',
  styleUrls: ['./rating-edit.component.css']
})
export class RatingEditComponent implements OnInit {

  @Input() rating!: Rating;

  @Output() save = new EventEmitter<Rating>();
  @Output() cancel = new EventEmitter<void>();

  editedStars = 0;
  editedComment = '';

  ngOnInit(): void {
    // create editable copy
    this.editedStars = this.rating.stars;
    this.editedComment = this.rating.comment;
  }

  setStars(stars: number): void {
    this.editedStars = stars;
  }

  onSave(): void {
    this.save.emit({
      ...this.rating,
      stars: this.editedStars,
      comment: this.editedComment
    });
  }

  onCancel(): void {
    this.cancel.emit();
  }
}
