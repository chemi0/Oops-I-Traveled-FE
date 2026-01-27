import { Component, OnInit } from '@angular/core';
import { RatingsService } from '../../services/ratings.service';
import { MatSnackBar } from '@angular/material/snack-bar';
import { RatingDto, PagedResult } from '../../models/rating.models';

@Component({
  selector: 'xp-admin-ratings',
  templateUrl: './admin-ratings.component.html',
  styleUrls: ['./admin-ratings.component.css']
})
export class AdminRatingsComponent implements OnInit {
  page = 1; size = 10; total = 0;
  items: RatingDto[] = [];
  loading = false; error = '';

  //constructor(private svc: RatingsService) {}
  constructor(private svc: RatingsService, private sb: MatSnackBar) {}

  ngOnInit(): void { this.load(); }

  private mapResponse(p: any) {
    // podrži više formata sa BE:
    this.items = p?.items ?? p?.result ?? p?.data ?? [];
    this.total = p?.totalCount ?? p?.total ?? p?.count ?? (Array.isArray(this.items) ? this.items.length : 0);
  }

  load(): void {
    this.loading = true;
    this.svc.admin(this.page, this.size).subscribe({
      next: (p: PagedResult<RatingDto>) => {
        this.mapResponse(p);
        this.loading = false;
      },
      error: e => {
        const msg =
          e?.status === 401 ? 'You are not logged in.' :
          e?.status === 403 ? 'You do not have permission.' :
          'An error occurred.';
        this.sb.open(msg, 'OK', { duration: 2500 });
        this.loading = false;
      }
    });
  }

  next(): void {
    // idi napred samo ako ima još zapisa
    if (this.page * this.size < this.total || this.items.length === this.size) {
      this.page++;
      this.load();
    }
  }
  prev() { if (this.page > 1) { this.page--; this.load(); } }

}
