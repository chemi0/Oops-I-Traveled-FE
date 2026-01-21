import { Component, OnInit, OnDestroy } from '@angular/core';
import { AuthService } from 'src/app/infrastructure/auth/auth.service';
import { StakeholdersService } from '../../stakeholders/stakeholders.service';
import { AdministrationService } from '../../administration/administration.service';
import { Problem } from '../../stakeholders/model/problem.model';
import { User } from '../../administration/model/user.model';
import { Tour } from '../../tour-authoring/model/tour.model';
import { TourService } from '../../tour-authoring/tour-authoring.service';

interface TourWithRating extends Tour {
  averageRating?: number;
}

@Component({
  selector: 'app-home',
  templateUrl: './home.component.html',
  styleUrls: ['./home.component.css'],
})
export class HomeComponent implements OnInit, OnDestroy {
  currentSlide = 0;
  slides: string[] = [
    'assets/images/HomeHeroPic1.jpeg',
    'assets/images/HomeHeroPic2.png',
    'assets/images/HomeHeroPic3.jpeg',
    'assets/images/HomeHeroPic4.jpeg',
  ];

  private slideInterval: any;

  // Admin dashboard data
  latestProblems: Problem[] = [];
  lowRatedTours: TourWithRating[] = [];
  newestUsers: User[] = [];
  loadingDashboard = false;
  selectedDifficulty: number = 3; 
  allTours: TourWithRating[] = []; 

  constructor(
    public authService: AuthService,
    private stakeholdersService: StakeholdersService,
    private administrationService: AdministrationService,
    private tourService: TourService
  ) {}

  ngOnInit(): void {
    if (!this.isAdmin()) {
      this.startSlideShow();
    }
    
    if (this.isAdmin()) {
      this.loadAdminDashboard();
    }
  }

  ngOnDestroy(): void {
    this.stopSlideShow();
  }

  startSlideShow(): void {
    this.slideInterval = setInterval(() => {
      this.nextSlide();
    }, 10000); // 10 sekundi
  }

  stopSlideShow(): void {
    if (this.slideInterval) {
      clearInterval(this.slideInterval);
    }
  }

  nextSlide(): void {
    this.currentSlide = (this.currentSlide + 1) % this.slides.length;
  }

  prevSlide(): void {
    this.currentSlide =
      this.currentSlide === 0 ? this.slides.length - 1 : this.currentSlide - 1;
  }

  goToSlide(index: number): void {
    this.currentSlide = index;
    this.stopSlideShow();
    this.startSlideShow(); // resetuj timer
  }

  isAdmin(): boolean {
    const user = this.authService.user$.value;
    return !!(user && user.role && user.role.toLowerCase() === 'administrator');
  }

  loadAdminDashboard(): void {
    this.loadingDashboard = true;
    
    this.stakeholdersService.getProblemsForAdmin().subscribe({
      next: (result) => {
        this.latestProblems = result.results
          .sort((a, b) => {
            const dateA = a.creationTime ? new Date(a.creationTime).getTime() : 0;
            const dateB = b.creationTime ? new Date(b.creationTime).getTime() : 0;
            return dateB - dateA;
          })
          .slice(0, 5);
      },
      error: (err) => console.error('Failed to load problems:', err)
    });

    this.tourService.getTours().subscribe({
      next: (result) => {
        this.allTours = result.results.map(t => ({ ...t, averageRating: t.difficulty }));
        this.filterToursByDifficulty();
      },
      error: (err) => console.error('Failed to load tours:', err)
    });

    this.administrationService.getUsers().subscribe({
      next: (users) => {
        this.newestUsers = [...users]
          .sort((a, b) => b.id - a.id)
          .slice(0, 5);
        this.loadingDashboard = false;
      },
      error: (err) => {
        console.error('Failed to load users:', err);
        this.loadingDashboard = false;
      }
    });
  }

  filterToursByDifficulty(): void {
    if (this.selectedDifficulty === 6) {
      this.lowRatedTours = [...this.allTours];
    } else {
      this.lowRatedTours = this.allTours.filter(t => t.difficulty === this.selectedDifficulty);
    }
  }

  onDifficultyChange(difficulty: number): void {
    this.selectedDifficulty = difficulty;
    this.filterToursByDifficulty();
  }

  getPriorityText(priority: number): string {
    switch(priority) {
      case 1: return 'Low';
      case 2: return 'Medium';
      case 3: return 'High';
      case 4: return 'Critical';
      case 5: return 'Urgent';
      default: return 'Unknown';
    }
  }

  getPriorityClass(priority: number): string {
    switch(priority) {
      case 1: return 'priority-low';
      case 2: return 'priority-medium';
      case 3: return 'priority-high';
      case 4: return 'priority-critical';
      case 5: return 'priority-urgent';
      default: return '';
    }
  }

  getRoleLabel(role: string): string {
    switch (Number(role)) {
      case 0: return 'Admin';
      case 1: return 'Author';
      case 2: return 'Tourist';
      default: return 'Unknown';
    }
  }

  getStars(rating: number): string {
    const fullStars = Math.floor(rating);
    const halfStar = rating % 1 >= 0.5 ? '½' : '';
    const emptyStars = 5 - Math.ceil(rating);
    return '⭐'.repeat(fullStars) + (halfStar ? '⭐' : '') + '☆'.repeat(emptyStars);
  }
}
