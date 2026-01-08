import { Component } from '@angular/core';
import { Router, ActivatedRoute } from '@angular/router';
import { MatSnackBar } from '@angular/material/snack-bar';
import { RatingsService } from '../../services/ratings.service';

@Component({
  selector: 'xp-rate-app',
  templateUrl: './rate-app.component.html',
  styleUrls: ['./rate-app.component.css'],
})
export class RateAppComponent {
  score = 5;
  comment = '';
  idForEdit: number | null = null;
  saving = false;

  constructor(
    private svc: RatingsService,
    private router: Router,
    private route: ActivatedRoute,
    private sb: MatSnackBar
  ) {
    const id = this.route.snapshot.paramMap.get('id');
    if (id) {
      this.idForEdit = +id;
    }
  }

  save(): void {
    if (this.score < 1 || this.score > 5) {
      this.sb.open('Allowed score range: 1–5.', 'OK', { duration: 2500 });
      return;
    }
    if ((this.comment || '').length > 500) {
      this.sb.open('Comment can have max 500 characters.', 'OK', {
        duration: 2500,
      });
      return;
    }

    this.saving = true;
    const payload = { score: this.score, comment: this.comment || undefined };

    const op = this.idForEdit
      ? this.svc.update(this.idForEdit, payload)
      : this.svc.create(payload);

    op.subscribe({
      next: (_) => {
        this.sb.open('Score saved.', 'OK', { duration: 2000 });
        this.router.navigate(['/ratings']);
      },
      error: (e) => {
        const msg =
          e?.status === 401
            ? 'You are not logged in.'
            : e?.status === 403
            ? 'You do not have permission.'
            : e?.status === 400
            ? e?.error || 'Validation failed.'
            : e?.status === 404
            ? 'Resource not found.'
            : 'An error occurred, please try again.';
        this.sb.open(msg, 'OK', { duration: 2500 });
        this.saving = false;
      },
    });
  }
  cancelEdit(): void {
    if (this.idForEdit) {
      // Ako je edit mode, resetuj formu
      this.idForEdit = null;
    }
    this.resetForm();

    // Opcionalno: navigacija nazad
    // this.router.navigate(['/ratings']);
  }

  private resetForm(): void {
    this.score = 0;
    this.comment = '';
  }
}
