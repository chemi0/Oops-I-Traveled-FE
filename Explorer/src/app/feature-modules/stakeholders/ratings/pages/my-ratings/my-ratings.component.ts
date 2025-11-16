import { Component, OnInit } from '@angular/core';
import { RatingsService } from '../../services/ratings.service';
import { RatingDto } from '../../models/rating.models';

@Component({
  selector: 'app-my-ratings',
  templateUrl: './my-ratings.component.html'
})
export class MyRatingsComponent implements OnInit {
  ratings: RatingDto[] = [];
  score = 5;
  comment = '';

  loading = false;
  error = '';

  constructor(private svc: RatingsService) {}

  ngOnInit(): void { this.load(); }

  load(): void {
    this.loading = true;
    this.error = '';
    this.svc.mine().subscribe({
      next: r => { this.ratings = r; this.loading = false; },
      error: e => { this.error = e?.error ?? 'Greška pri učitavanju.'; this.loading = false; }
    });
  }

  save(): void {
    this.svc.create({ score: this.score, comment: this.comment || undefined }).subscribe({
      next: _ => { this.score = 5; this.comment = ''; this.load(); },
      error: e => this.error = e?.error ?? 'Greška pri čuvanju.'
    });
  }

  delete(id: number): void {
    this.svc.remove(id).subscribe({ next: _ => this.load() });
  }
}
