import { Component, OnInit } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { TourService } from '../tour-authoring.service';
import { Tour } from '../model/tour.model';
import { AuthService } from 'src/app/infrastructure/auth/auth.service';
import { ShoppingCartService } from '../../shopping-cart/services/shopping-cart.service';
import { MatSnackBar } from '@angular/material/snack-bar';
import * as L from 'leaflet';
import { TransportType } from '../model/transport-time.model';
import { StakeholdersService } from '../../stakeholders/stakeholders.service';

@Component({
  selector: 'app-tour-details',
  templateUrl: './tour-details.component.html',
  styleUrls: ['./tour-details.component.css']
})
export class TourDetailsComponent implements OnInit {
  tour: Tour | null = null;
  loading = true;
  placeholderImage = 'assets/images/tour-placeholder.jpg';
  addingToCart = false;
  mapWaypoints: L.LatLng[] = [];
  mapWaypointNames: string[] = [];
  busScheduleLink = 'http://www.gspns.rs/';
  creatorName = '';

  constructor(
    private route: ActivatedRoute,
    private router: Router,
    private tourService: TourService,
    private authService: AuthService,
    private cartService: ShoppingCartService,
    private stakeholdersService: StakeholdersService,
    private snackBar: MatSnackBar
  ) { }

  ngOnInit(): void {
    const tourId = this.route.snapshot.params['id'];
    if (tourId) {
      this.loadTourDetails(+tourId);
    } else {
      this.loading = false;
    }
  }

  loadTourDetails(tourId: number): void {
    this.loading = true;
    // Use author endpoint to get full tour details with keypoints and equipment
    this.tourService.getTourById(tourId).subscribe({
      next: (tour) => {
        this.tour = tour;
        this.loading = false;
        this.processMapData();
        this.loadCreatorProfile(tour.creatorId);
      },
      error: (err) => {
        console.error('Error loading tour details:', err);
        this.loading = false;
      }
    });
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

  getThumbnail(tour: Tour): string {
    if (tour.keypoints && tour.keypoints.length > 0) {
      const firstKeypoint = tour.keypoints[0];
      if (firstKeypoint && firstKeypoint.imageUrl) {
        return firstKeypoint.imageUrl;
      }
    }
    return this.placeholderImage;
  }

  getDifficultyLabel(difficulty: number): string {
    const labels = ['', 'Easy', 'Moderate', 'Challenging', 'Hard', 'Expert'];
    return labels[difficulty] || 'Unknown';
  }

  addToCart(): void {
    // Check if user is logged in
    if (!this.isLoggedIn()) {
      // Redirect to login page
      this.router.navigate(['/login']);
      return;
    }

    if (!this.tour) return;

    this.addingToCart = true;
    this.cartService.addToCart(this.tour.id).subscribe({
      next: () => {
        this.addingToCart = false;
        this.snackBar.open('Tour added to cart!', 'Close', { duration: 3000 });
      },
      error: (err) => {
        console.error('Error adding to cart:', err);
        this.addingToCart = false;
        this.snackBar.open('Failed to add tour to cart.', 'Close', { duration: 3000 });
      }
    });
  }

  isLoggedIn(): boolean {
    const user = this.authService.user$.value;
    return user && user.id > 0;
  }

  processMapData(): void {
    if (this.tour && this.tour.keypoints && this.tour.keypoints.length > 0) {
      const visibleKeypoints = this.tour.keypoints.slice(0, 2);
      this.mapWaypoints = visibleKeypoints.map(kp => L.latLng(kp.latitude, kp.longitude));
      this.mapWaypointNames = visibleKeypoints.map(kp => kp.title);
    }
  }

  loadCreatorProfile(creatorId: number): void {
    this.stakeholdersService.getProfile(creatorId).subscribe({
      next: (profile) => {
        this.creatorName = `${profile.name} ${profile.surname}`;
      },
      error: (err) => {
        console.error('Error loading creator profile:', err);
        this.creatorName = `Creator #${creatorId}`;
      }
    });
  }

  getTransportIcon(type: number): string {
    switch (type) {
      case 1: return 'directions_walk';
      case 2: return 'directions_bike';
      case 3: return 'directions_car';
      default: return 'help';
    }
  }

  getTransportLabel(type: number): string {
    switch (type) {
      case 1: return 'On Foot';
      case 2: return 'By Bike';
      case 3: return 'By Car';
      default: return 'Other';
    }
  }

  getDifficultyColor(difficulty: number): string {
    const colors = ['#4caf50', '#8bc34a', '#ffc107', '#ff9800', '#f44336', '#b71c1c'];
    return colors[difficulty] || '#757575';
  }

  shouldShowAddToCart(): boolean {
    const user = this.authService.user$.value;
    // Show for non-logged-in users OR tourists only
    if (!user || user.id === 0) {
      return true; // Not logged in
    }
    // Check if user is tourist (role = 'tourist')
    return user.role === 'tourist';
  }
}
