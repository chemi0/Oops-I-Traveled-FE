import { Component, OnInit, OnDestroy, ViewChild, ElementRef, AfterViewInit } from '@angular/core';
import { AuthService } from 'src/app/infrastructure/auth/auth.service';
import { StakeholdersService } from '../../stakeholders/stakeholders.service';
import { AdministrationService } from '../../administration/administration.service';
import { Problem } from '../../stakeholders/model/problem.model';
import { User } from '../../administration/model/user.model';
import { Tour } from '../../tour-authoring/model/tour.model';
import { TourService } from '../../tour-authoring/tour-authoring.service';
import { TourExecutionService } from '../../tour-execution/tour-execution.service';
import { Chart, ChartConfiguration, ChartOptions, registerables } from 'chart.js';

// Register Chart.js components
Chart.register(...registerables);

interface TourWithRating extends Tour {
  averageRating?: number;
}

@Component({
  selector: 'app-home',
  templateUrl: './home.component.html',
  styleUrls: ['./home.component.css'],
})
export class HomeComponent implements OnInit, OnDestroy, AfterViewInit {

  @ViewChild('heroVideo', { static: false }) heroVideo?: ElementRef<HTMLVideoElement>;
  @ViewChild('publicHeroVideo', { static: false }) publicHeroVideo?: ElementRef<HTMLVideoElement>;

  // Admin dashboard data
  latestProblems: Problem[] = [];
  lowRatedTours: TourWithRating[] = [];
  newestUsers: User[] = [];
  loadingDashboard = false;
  selectedDifficulty: number = 3; 
  allTours: TourWithRating[] = [];

  // Chart configuration
  public barChartData: ChartConfiguration<'bar'>['data'] = {
    labels: [],
    datasets: [
      {
        data: [],
        label: 'Number of Tours',
        backgroundColor: 'rgba(63, 81, 181, 0.7)',
        borderColor: 'rgba(63, 81, 181, 1)',
        borderWidth: 1
      }
    ]
  };

  public barChartOptions: ChartOptions<'bar'> = {
    responsive: true,
    maintainAspectRatio: false,
    scales: {
      y: {
        beginAtZero: true,
        ticks: {
          stepSize: 1
        }
      }
    },
    plugins: {
      legend: {
        display: true,
        position: 'top'
      },
      title: {
        display: true,
        text: 'Number of Tours by Price Range'
      }
    }
  };

  // Pie chart for tour execution status
  public pieChartData: ChartConfiguration<'pie'>['data'] = {
    labels: ['Active', 'Completed', 'Abandoned'],
    datasets: [
      {
        data: [0, 0, 0],
        backgroundColor: [
          'rgba(255, 193, 7, 0.7)',  // Yellow for Active
          'rgba(76, 175, 80, 0.7)',  // Green for Completed
          'rgba(244, 67, 54, 0.7)'   // Red for Abandoned
        ],
        borderColor: [
          'rgba(255, 193, 7, 1)',
          'rgba(76, 175, 80, 1)',
          'rgba(244, 67, 54, 1)'
        ],
        borderWidth: 1
      }
    ]
  };

  public pieChartOptions: ChartOptions<'pie'> = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: {
        display: true,
        position: 'right'
      },
      title: {
        display: true,
        text: 'Tour Execution Status'
      }
    }
  };

  tourExecutions: any[] = [];

  constructor(
    public authService: AuthService,
    private stakeholdersService: StakeholdersService,
    private administrationService: AdministrationService,
    private tourService: TourService,
    private tourExecutionService: TourExecutionService
  ) {}

  ngOnInit(): void {
    if (this.isAdmin()) {
      this.loadAdminDashboard();
    }
  }

  ngAfterViewInit(): void {
    // Use setTimeout to ensure the video element is available after *ngIf renders
    setTimeout(() => {
      // Admin video
      if (this.heroVideo && this.heroVideo.nativeElement) {
        const video = this.heroVideo.nativeElement;
        video.muted = true;
        video.load(); // Force reload the video
        const playPromise = video.play();
        
        if (playPromise !== undefined) {
          playPromise.catch(err => {
            console.log('Admin video autoplay was prevented:', err);
            // If autoplay is blocked, try playing on user interaction
            document.addEventListener('click', () => {
              video.play();
            }, { once: true });
          });
        }
      }
      
      // Public/Tourist video
      if (this.publicHeroVideo && this.publicHeroVideo.nativeElement) {
        const video = this.publicHeroVideo.nativeElement;
        video.muted = true;
        video.load(); // Force reload the video
        const playPromise = video.play();
        
        if (playPromise !== undefined) {
          playPromise.catch(err => {
            console.log('Public video autoplay was prevented:', err);
            // If autoplay is blocked, try playing on user interaction
            document.addEventListener('click', () => {
              video.play();
            }, { once: true });
          });
        }
      }
    }, 0);
  }

  ngOnDestroy(): void {}

  isAdmin(): boolean {
    const user = this.authService.user$.value;
    return !!(user && user.role && user.role.toLowerCase() === 'administrator');
  }

  isAuthor(): boolean {
    const user = this.authService.user$.value;
    return !!(user && user.role && user.role.toLowerCase() === 'author');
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
        this.updateChartData();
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

    // Load tour execution data
    this.tourExecutionService.getAllTourExecutions().subscribe({
      next: (executions) => {
        this.tourExecutions = executions;
        console.log('Loaded tour executions:', executions);
        this.updateExecutionChartData();
      },
      error: (err) => {
        console.error('Failed to load tour executions:', err);
        // If admin endpoint doesn't exist, use mock data for demonstration
        this.tourExecutions = [
          { id: 1, status: 0, tourId: 1, touristId: 1 },  // Active
          { id: 2, status: 1, tourId: 2, touristId: 2 },  // Completed
          { id: 3, status: 1, tourId: 3, touristId: 3 },  // Completed
          { id: 4, status: 2, tourId: 4, touristId: 4 },  // Abandoned
          { id: 5, status: 0, tourId: 5, touristId: 5 },  // Active
          { id: 6, status: 1, tourId: 6, touristId: 6 },  // Completed
        ];
        console.log('Using mock data for tour executions');
        this.updateExecutionChartData();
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

  updateChartData(): void {
    // Define price ranges
    const priceRanges = [
      { label: '$0-10', min: 0, max: 10 },
      { label: '$11-20', min: 11, max: 20 },
      { label: '$21-30', min: 21, max: 30 },
      { label: '$31-40', min: 31, max: 40 },
      { label: '$41-50', min: 41, max: 50 },
      { label: '$51-60', min: 51, max: 60 },
      { label: '$61-70', min: 61, max: 70 },
      { label: '$71-80', min: 71, max: 80 },
      { label: '$81-90', min: 81, max: 90 },
      { label: '$91-100', min: 91, max: 100 },
      { label: '$100+', min: 101, max: Infinity }
    ];

    // Count tours in each price range
    const counts = priceRanges.map(range => {
      return this.allTours.filter(tour => 
        tour.price >= range.min && tour.price <= range.max
      ).length;
    });

    console.log('Tour counts by price range:', counts);
    console.log('All tours:', this.allTours);

    // Update chart data - create new object to trigger change detection
    this.barChartData = {
      labels: priceRanges.map(r => r.label),
      datasets: [
        {
          data: counts,
          label: 'Number of Tours',
          backgroundColor: 'rgba(63, 81, 181, 0.7)',
          borderColor: 'rgba(63, 81, 181, 1)',
          borderWidth: 1
        }
      ]
    };
  }

  updateExecutionChartData(): void {
    // Get all tour executions and count by status
    // Status: 0 = InProgress (Active), 1 = Completed, 2 = Abandoned
    const activeCount = this.tourExecutions.filter(te => te.status === 0).length;
    const completedCount = this.tourExecutions.filter(te => te.status === 1).length;
    const abandonedCount = this.tourExecutions.filter(te => te.status === 2).length;

    console.log('Tour execution counts:', { activeCount, completedCount, abandonedCount });

    // Update pie chart data
    this.pieChartData = {
      labels: ['Active', 'Completed', 'Abandoned'],
      datasets: [
        {
          data: [activeCount, completedCount, abandonedCount],
          backgroundColor: [
            'rgba(255, 193, 7, 0.7)',  // Yellow for Active
            'rgba(76, 175, 80, 0.7)',  // Green for Completed
            'rgba(244, 67, 54, 0.7)'   // Red for Abandoned
          ],
          borderColor: [
            'rgba(255, 193, 7, 1)',
            'rgba(76, 175, 80, 1)',
            'rgba(244, 67, 54, 1)'
          ],
          borderWidth: 1
        }
      ]
    };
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
