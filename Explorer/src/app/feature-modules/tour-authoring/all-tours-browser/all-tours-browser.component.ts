import { Component, OnInit } from '@angular/core';
import { Tour, TourStatus } from '../model/tour.model';
import { Router } from '@angular/router';
import { TourService } from '../tour-authoring.service';
import { AuthService } from 'src/app/infrastructure/auth/auth.service';

@Component({
  selector: 'app-all-tours-browser',
  templateUrl: './all-tours-browser.component.html',
  styleUrls: ['./all-tours-browser.component.css']
})
export class AllToursBrowserComponent implements OnInit {
  allTours: Tour[] = [];
  filteredTours: Tour[] = [];
  loading = true;

  // Filter options
  selectedDifficulty: number = 0; // 0 = All
  selectedPriceRange: string = 'all';
  searchText: string = '';
  sortBy: string = 'none'; // 'none', 'price-asc', 'price-desc', 'difficulty-asc', 'difficulty-desc'

  // Placeholder image for tours without images
  placeholderImage = 'assets/images/tour-placeholder.jpg';
  private imageErrorOccurred = new Set<string>(); // Track images that already errored

  // Price ranges for filtering
  priceRanges = [
    { value: 'all', label: 'All Prices' },
    { value: '0-50', label: '$0 - $50' },
    { value: '50-100', label: '$50 - $100' },
    { value: '100-200', label: '$100 - $200' },
    { value: '200-500', label: '$200 - $500' },
    { value: '500+', label: '$500+' }
  ];

  constructor(
    private tourService: TourService,
    private router: Router,
    private authService: AuthService
  ) { }

  ngOnInit(): void {
    this.loadTours();
  }

  loadTours(): void {
    this.loading = true;
    // Load all published tours from author endpoint (which includes keypoints)
    this.tourService.getTours().subscribe({
      next: (res) => {
        // Filter only published tours
        this.allTours = res.results.filter(tour => 
          tour.status === TourStatus.Published
        );
        this.applyFilters();
        this.loading = false;
      },
      error: (err) => {
        console.error('Error loading tours:', err);
        this.loading = false;
      }
    });
  }

  applyFilters(): void {
    let filtered = [...this.allTours];

    // Filter by difficulty
    if (this.selectedDifficulty > 0) {
      filtered = filtered.filter(tour => tour.difficulty === this.selectedDifficulty);
    }

    // Filter by price range
    if (this.selectedPriceRange !== 'all') {
      filtered = filtered.filter(tour => this.matchesPriceRange(tour.price));
    }

    // Filter by search text
    if (this.searchText.trim()) {
      const search = this.searchText.toLowerCase();
      filtered = filtered.filter(tour =>
        tour.title.toLowerCase().includes(search) ||
        tour.description.toLowerCase().includes(search) ||
        tour.tags.some(tag => tag.toLowerCase().includes(search))
      );
    }

    // Apply sorting
    filtered = this.applySorting(filtered);

    this.filteredTours = filtered;
  }

  matchesPriceRange(price: number): boolean {
    switch (this.selectedPriceRange) {
      case '0-50': return price <= 50;
      case '50-100': return price > 50 && price <= 100;
      case '100-200': return price > 100 && price <= 200;
      case '200-500': return price > 200 && price <= 500;
      case '500+': return price > 500;
      default: return true;
    }
  }

  applySorting(tours: Tour[]): Tour[] {
    switch (this.sortBy) {
      case 'price-asc':
        return tours.sort((a, b) => a.price - b.price);
      case 'price-desc':
        return tours.sort((a, b) => b.price - a.price);
      case 'difficulty-asc':
        return tours.sort((a, b) => a.difficulty - b.difficulty);
      case 'difficulty-desc':
        return tours.sort((a, b) => b.difficulty - a.difficulty);
      default:
        return tours;
    }
  }

  onDifficultyChange(): void {
    this.applyFilters();
  }

  onPriceRangeChange(): void {
    this.applyFilters();
  }

  onSearchChange(): void {
    this.applyFilters();
  }

  onSortChange(): void {
    this.applyFilters();
  }

  getStars(difficulty: number): string {
    return '⭐'.repeat(difficulty);
  }

  getDiscountedPrice(tour: Tour): number {
    if (tour.isOnSale && tour.saleDiscountPercentage) {
      return tour.price * (1 - tour.saleDiscountPercentage / 100);
    }
    return tour.price;
  }

  viewTourDetails(tourId: number): void {
    // Navigate to tour details page
    this.router.navigate(['/tour-details', tourId]);
  }

  clearFilters(): void {
    this.selectedDifficulty = 0;
    this.selectedPriceRange = 'all';
    this.searchText = '';
    this.sortBy = 'none';
    this.applyFilters();
  }

  getThumbnail(tour: Tour): string {
    // Return first keypoint image if exists, otherwise placeholder
    if (tour.keypoints && tour.keypoints.length > 0) {
      const firstKeypoint = tour.keypoints[0];
      if (firstKeypoint && firstKeypoint.imageUrl) {
        return firstKeypoint.imageUrl;
      }
    }
    return this.placeholderImage;
  }

  onImageError(event: Event): void {
    const target = event.target as HTMLImageElement;
    const currentSrc = target.src;
    
    // Prevent infinite loop - only try to set placeholder once per image
    if (currentSrc !== this.placeholderImage && !this.imageErrorOccurred.has(currentSrc)) {
      this.imageErrorOccurred.add(currentSrc);
      target.src = this.placeholderImage;
    }
  }

  isAuthor(): boolean {
    const user = this.authService.user$.value;
    return !!(user && user.role && user.role.toLowerCase() === 'author');
  }
}
