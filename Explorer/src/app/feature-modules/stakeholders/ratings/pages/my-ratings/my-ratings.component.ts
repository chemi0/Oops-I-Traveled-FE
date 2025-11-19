import { Component, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { MatSnackBar } from '@angular/material/snack-bar';
import { RatingsService } from '../../services/ratings.service';
import { RatingDto } from '../../models/rating.models';

@Component({
  selector: 'xp-my-ratings',
  templateUrl: './my-ratings.component.html'
})
export class MyRatingsComponent implements OnInit {
  ratings: RatingDto[] = [];
  score = 5;
  comment = '';

  loading = false;
  error = '';
  
  //edit?: RatingDto; 

  //constructor(private svc: RatingsService) {}
  constructor(private svc: RatingsService, private router: Router, private sb: MatSnackBar) {}

  ngOnInit(): void { this.load(); }

  load(): void {
    this.loading = true; this.error = '';
    this.svc.mine().subscribe({
      next: r => { this.ratings = r; this.loading = false; },
      error: e => { 
        if (e?.status === 404) { this.ratings = []; this.error = ''; }
        else this.error = e?.error ?? 'Error loading.';
        this.loading = false;
      }
    });
  }
/*
  save(): void {
    this.svc.create({ score: this.score, comment: this.comment || undefined }).subscribe({
      next: _ => { this.score = 5; this.comment = ''; this.load(); },
      error: e => this.error = this.msg(e)
    });
  }

  startEdit(r: RatingDto): void {
    this.edit = { ...r };
  }

  saveEdit(): void {
    if (!this.edit) return;
    const { id, score, comment } = this.edit;
    if (score < 1 || score > 5) { this.error = 'Dozvoljene su ocene 1–5.'; return; }
    this.svc.update(id, { score, comment: comment || undefined }).subscribe({
      next: _ => { this.edit = undefined; this.load(); },
      error: e => this.error = this.msg(e)
    });
  }

  cancelEdit(): void { this.edit = undefined; }
*/

  create(): void {
    this.router.navigate(['/ratings/new']);
  }

  edit(r: RatingDto): void {
    // jednostavno edit preko :id
    this.router.navigate(['/ratings/edit', r.id]);
  }

  delete(id: number): void {
    if (!confirm('Obriši ovu ocenu?')) return;
    this.svc.remove(id).subscribe({
      next: _ => { this.sb.open('Obrisano.', 'OK', { duration: 1500 }); this.load(); },
      error: e => {
        const msg =
          e?.status === 401 ? 'Niste prijavljeni.' :
          e?.status === 403 ? 'Nemate dozvolu.' :
          e?.status === 404 ? 'Stavka nije pronađena.' :
          'Došlo je do greške.';
        this.sb.open(msg, 'OK', { duration: 2500 });
      }
    });
  }
}
