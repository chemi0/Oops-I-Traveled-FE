import { Component, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { MatSnackBar } from '@angular/material/snack-bar';
import { RatingsService } from '../../services/ratings.service';
import { RatingDto } from '../../models/rating.models';
import { Pipe, PipeTransform } from '@angular/core';

@Pipe({ name: 'truncate' })
export class TruncatePipe implements PipeTransform {
  transform(value: string | null | undefined, limit: number = 80): string {
    if (!value || value.trim() === '') return '-';
    return value.length > limit ? value.substring(0, limit) + '...' : value;
  }
}
@Component({
  selector: 'xp-my-ratings',
  templateUrl: './my-ratings.component.html',
  styleUrls: ['./my-ratings.component.css'],
})
export class MyRatingsComponent implements OnInit {
  ratings: RatingDto[] = [];
  score = 5;
  comment = '';

  loading = false;
  error = '';

  constructor(
    private svc: RatingsService,
    private router: Router,
    private sb: MatSnackBar
  ) {}

  ngOnInit(): void {
    this.load();
  }

  load(): void {
    this.loading = true;
    this.error = '';
    this.svc.mine().subscribe({
      next: (r) => {
        this.ratings = r;
        this.loading = false;
      },
      error: (e) => {
        if (e?.status === 404) {
          this.ratings = [];
          this.error = '';
        } else this.error = e?.error ?? 'Error loading.';
        this.loading = false;
      },
    });
  }

  // Funkcija za prosečnu ocenu
  getAverageScore(): number {
    if (!this.ratings || this.ratings.length === 0) return 0;
    const sum = this.ratings.reduce((acc, r) => acc + r.score, 0);
    return sum / this.ratings.length;
  }

  // Funkcija za zvezdice
  getStars(score: number): string {
    const roundedScore = Math.round(score * 2) / 2; // Zaokruživanje na 0.5
    const fullStars = Math.floor(roundedScore);
    const hasHalfStar = roundedScore % 1 !== 0;
    const emptyStars = 5 - fullStars - (hasHalfStar ? 1 : 0);

    let stars = '';

    // Puni zvezdice
    for (let i = 0; i < fullStars; i++) {
      stars += '★';
    }

    // Polovina zvezdice
    if (hasHalfStar) {
      stars += '½';
    }

    // Prazne zvezdice
    for (let i = 0; i < emptyStars; i++) {
      stars += '☆';
    }

    return stars;
  }

  // Alternativna verzija sa emoji zvezdicama (bez polovine)
  getStarEmojis(score: number): string {
    const fullStars = Math.floor(score);
    const emptyStars = 5 - fullStars;

    return '⭐'.repeat(fullStars) + '☆'.repeat(emptyStars);
  }

  // Truncate funkcija za prikaz komentara
  truncateComment(
    comment: string | undefined | null,
    limit: number = 80
  ): string {
    if (!comment) return '-';
    if (comment.length <= limit) return comment;
    return comment.substring(0, limit) + '...';
  }

  // Formatiranje datuma (opciono ako želite dodatnu kontrolu)
  formatDate(dateString: string | Date): string {
    if (!dateString) return '-';
    const date = new Date(dateString);
    return date.toLocaleDateString('sr-RS', {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  }

  create(): void {
    this.router.navigate(['/ratings/new']);
  }

  edit(r: RatingDto): void {
    this.router.navigate(['/ratings/edit', r.id]);
  }

  delete(id: number): void {
    if (!confirm('Da li ste sigurni da želite da obrišete ovu ocenu?')) return;
    this.svc.remove(id).subscribe({
      next: (_) => {
        this.sb.open('Ocena uspešno obrisana.', 'OK', { duration: 1500 });
        this.load();
      },
      error: (e) => {
        const msg =
          e?.status === 401
            ? 'Niste prijavljeni.'
            : e?.status === 403
            ? 'Nemate dozvolu za ovu akciju.'
            : e?.status === 404
            ? 'Ocena nije pronađena.'
            : 'Došlo je do greške prilikom brisanja.';
        this.sb.open(msg, 'OK', { duration: 2500 });
      },
    });
  }

  // Dodatna funkcija za broj ocena po oceni (za grafikone/chart)
  getScoreDistribution(): { score: number; count: number }[] {
    const distribution = Array.from({ length: 5 }, (_, i) => ({
      score: i + 1,
      count: 0,
    }));

    this.ratings.forEach((rating) => {
      const index = rating.score - 1;
      if (index >= 0 && index < 5) {
        distribution[index].count++;
      }
    });

    return distribution;
  }

  // Funkcija za ukupan broj ocena sa komentarima
  getRatingsWithComments(): number {
    return this.ratings.filter((r) => r.comment && r.comment.trim().length > 0)
      .length;
  }

  // Dodatna funkcija za ukupan broj ocena bez komentara
  getRatingsWithoutComments(): number {
    return this.ratings.filter(
      (r) => !r.comment || r.comment.trim().length === 0
    ).length;
  }
}
