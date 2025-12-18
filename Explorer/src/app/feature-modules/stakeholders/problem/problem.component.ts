import { Component, OnInit, OnDestroy, AfterViewInit } from '@angular/core';
import { StakeholdersService } from '../stakeholders.service';
import { Problem, ProblemCategory, ProblemStatus } from '../model/problem.model';
import { PagedResults } from 'src/app/shared/model/paged-results.model';
import { Router, NavigationEnd, NavigationStart, ActivatedRoute } from '@angular/router';
import { Subscription, filter } from 'rxjs';

@Component({
  selector: 'xp-problem',
  templateUrl: './problem.component.html',
  styleUrls: ['./problem.component.css']
})
export class ProblemComponent implements OnInit, OnDestroy {

  problems: Problem[] = [];
  filteredProblems: Problem[] = [];
  selectedProblem: Problem;
  shouldRenderProblemForm: boolean = false;
  shouldEdit: boolean = false;
  selectedCategory: number | null = null;
  selectedStatus: number | null = null;
  private routerSubscription?: Subscription;
  private isLoading: boolean = false;
  
  constructor(
    private service: StakeholdersService,
    private router: Router,
    private route: ActivatedRoute
  ) { }

  ngOnInit(): void {
    this.getProblems();
    
    this.routerSubscription = this.router.events.subscribe((event: any) => {
      if (event instanceof NavigationEnd) {
        if (event.url === '/problems' || event.urlAfterRedirects === '/problems') {
          this.getProblems();
        }
      }
    });
  }

  ngOnDestroy(): void {
    if (this.routerSubscription) {
      this.routerSubscription.unsubscribe();
    }
  }
  
  deleteProblem(id: number): void {
    this.service.deleteProblem(id).subscribe({
      next: () => {
        this.getProblems();
      },
    })
  }

  getProblems(): void {
    this.service.getProblems().subscribe({
      next: (result: PagedResults<Problem>) => {
        this.problems = result.results;
        this.filteredProblems = result.results;
      },
      error: (error) => {
        console.error('Error loading problems:', error);
      }
    })
  }

  applyFilters(): void {
    this.filteredProblems = this.problems.filter(problem => {
      const categoryMatch = this.selectedCategory === null || problem.category === this.selectedCategory;
      const statusMatch = this.selectedStatus === null || problem.status === this.selectedStatus;
      return categoryMatch && statusMatch;
    });
  }

  clearFilters(): void {
    this.selectedCategory = null;
    this.selectedStatus = null;
    this.filteredProblems = this.problems;
  }

  onEditClicked(problem: Problem): void {
    this.selectedProblem = problem;
    this.shouldRenderProblemForm = true;
    this.shouldEdit = true;
  }

  onAddClicked(): void {
    this.shouldEdit = false;
    this.shouldRenderProblemForm = true;
  }

  onProblemUpdated(): void {
    this.shouldRenderProblemForm = false;
    this.getProblems();
  }

  viewProblemDetails(problemId: number | undefined): void {
    if (problemId) {
      console.log('View problem details:', problemId);
      this.router.navigate(['/problem-details', problemId]);
    }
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

  getCategoryText(category: ProblemCategory): string {
    switch(category) {
      case ProblemCategory.Safety: return 'Safety';
      case ProblemCategory.Maintenance: return 'Maintenance';
      case ProblemCategory.Other: return 'Other';
      default: return 'Unknown';
    }
  }

  getStatusText(status: ProblemStatus | undefined): string {
    if (status === undefined) return 'Open';
    switch(status) {
      case ProblemStatus.Open: return 'Open';
      case ProblemStatus.ResolvedByTourist: return 'Resolved';
      case ProblemStatus.Unresolved: return 'Unresolved';
      default: return 'Unknown';
    }
  }

  getStatusClass(status: ProblemStatus | undefined): string {
    if (status === undefined) return 'status-open';
    switch(status) {
      case ProblemStatus.Open: return 'status-open';
      case ProblemStatus.ResolvedByTourist: return 'status-resolved';
      case ProblemStatus.Unresolved: return 'status-unresolved';
      default: return '';
    }
  }
}
