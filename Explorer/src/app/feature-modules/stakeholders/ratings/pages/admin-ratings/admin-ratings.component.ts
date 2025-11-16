import { Component, OnInit } from '@angular/core';
import { RatingsService } from '../../services/ratings.service';
import { RatingDto } from '../../models/rating.models';

@Component({
  selector: 'app-admin-ratings',
  templateUrl: './admin-ratings.component.html'
})
export class AdminRatingsComponent implements OnInit {
  page = 1; size = 10; total = 0;
  items: RatingDto[] = [];
  loading = false; error = '';

  constructor(private svc: RatingsService) {}

  ngOnInit(): void { this.load(); }

  load(): void {
    this.loading = true; this.error = '';
    this.svc.admin(this.page, this.size).subscribe({
      next: res => { this.items = res.items; this.total = res.totalCount; this.loading = false; },
      error: e => { this.error = e?.error ?? 'Greška pri učitavanju.'; this.loading = false; }
    });
  }

  next() { if (this.page * this.size < this.total) { this.page++; this.load(); } }
  prev() { if (this.page > 1) { this.page--; this.load(); } }
}
