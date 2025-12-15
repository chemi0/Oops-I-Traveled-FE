import { Component, OnInit } from '@angular/core';
import { TourPurchaseToken } from '../../models/tour-purchase-token.model';
import { TourPurchaseTokenService } from '../../services/tour-purchase-token.service';
import { TokensModule } from '../../tokens.module';

@Component({
  selector: 'app-tokens',
  templateUrl: './tokens.component.html',
  styleUrls: ['./tokens.component.css'],
})
export class TokensComponent implements OnInit {
  tokens: TourPurchaseToken[] = [];
  isLoading = false;
  error: string | null = null;

  constructor(private tokenService: TourPurchaseTokenService) {}

  ngOnInit(): void {
    this.loadTokens();
  }

  loadTokens(): void {
    this.isLoading = true;
    this.error = null;

    this.tokenService.getMyTokens().subscribe({
      next: (data) => {
        this.tokens = data;
        this.isLoading = false;
      },
      error: () => {
        this.error = 'Došlo je do greške prilikom učitavanja tokena.';
        this.isLoading = false;
      },
    });
  }

  getStatusClass(status: string): string {
    switch (status) {
      case 'Active':
        return 'status-pill status-active';
      case 'Used':
        return 'status-pill status-used';
      case 'Expired':
        return 'status-pill status-expired';
      default:
        return 'status-pill';
    }
  }

  formatDate(dateStr: string): string {
    const d = new Date(dateStr);
    return d.toLocaleDateString();
  }
}
