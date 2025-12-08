import { Component, OnInit, OnDestroy } from '@angular/core';
import { StakeholdersService } from '../stakeholders.service';
import { Problem, ProblemCategory, ProblemStatus } from '../model/problem.model';
import { PagedResults } from 'src/app/shared/model/paged-results.model';
import { Router, NavigationEnd } from '@angular/router';
import { Subscription, filter } from 'rxjs';
import { MatDialog } from '@angular/material/dialog';
import { SetDeadlineDialogComponent } from '../set-deadline-dialog/set-deadline-dialog.component';

@Component({
  selector: 'xp-admin-problems',
  templateUrl: './admin-problems.component.html',
  styleUrls: ['./admin-problems.component.css']
})
export class AdminProblemsComponent implements OnInit, OnDestroy {

  problems: Problem[] = [];
  filteredProblems: Problem[] = [];
  selectedCategory: number | null = null;
  selectedPriority: number | null = null;
  selectedStatus: number | null = null;
  showOnlyUnresolved: boolean = false;
  private routerSubscription?: Subscription;
  
  constructor(
    private service: StakeholdersService,
    private router: Router,
    private dialog: MatDialog
  ) { }

  ngOnInit(): void {
    // Initial load
    this.getProblems();
    
    this.routerSubscription = this.router.events.subscribe((event: any) => {
      if (event instanceof NavigationEnd) {
        if (event.url === '/admin-problems' || event.urlAfterRedirects === '/admin-problems') {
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

  getProblems(): void {
    this.service.getProblemsForAdmin().subscribe({
      next: (result: PagedResults<any>) => {
        this.problems = result.results.map((p: any) => ({
          ...p,
          deadline: p.adminDeadline || p.deadline
        }));
        this.filteredProblems = this.problems;
      },
      error: (error) => {
        
        
        
        // Set empty array so UI doesn't crash
        this.problems = [];
        this.filteredProblems = [];
      }
    })
  }

  applyFilters(): void {
    this.filteredProblems = this.problems.filter(problem => {
      const categoryMatch = this.selectedCategory === null || problem.category === this.selectedCategory;
      const priorityMatch = this.selectedPriority === null || problem.priority === this.selectedPriority;
      const statusMatch = this.selectedStatus === null || problem.status === this.selectedStatus;
      const unresolvedMatch = !this.showOnlyUnresolved || (problem.status !== ProblemStatus.ResolvedByTourist);
      return categoryMatch && priorityMatch && statusMatch && unresolvedMatch;
    });
  }

  clearFilters(): void {
    this.selectedCategory = null;
    this.selectedPriority = null;
    this.selectedStatus = null;
    this.showOnlyUnresolved = false;
    this.filteredProblems = this.problems;
  }

  viewProblemDetails(problemId: number | undefined): void {
    if (problemId) {
      this.router.navigate(['/problem-details', problemId]);
    }
  }

  setDeadline(problem: Problem): void {
    if (!problem.id) return;

    const dialogRef = this.dialog.open(SetDeadlineDialogComponent, {
      width: '500px',
      data: { 
        problemId: problem.id, 
        tourName: problem.tourName || `Tour #${problem.tourId}` 
      }
    });

    dialogRef.afterClosed().subscribe(result => {
      if (result && problem.id) {
        this.service.setProblemDeadline(problem.id, result).subscribe({
          next: (updatedProblem: any) => {
            
            const deadlineValue = updatedProblem.adminDeadline;
            
            const problemsIndex = this.problems.findIndex(p => p.id === problem.id);
            if (problemsIndex !== -1) {
              this.problems[problemsIndex].deadline = deadlineValue;
            }
            const filteredIndex = this.filteredProblems.findIndex(p => p.id === problem.id);
            if (filteredIndex !== -1) {
              this.filteredProblems[filteredIndex].deadline = deadlineValue;
            }
            alert('Deadline set successfully!');
          },
          error: (error) => {
            alert('Error setting deadline. Please try again.');
          }
        });
      }
    });
  }

  closeProblem(problemId: number | undefined): void {
    if (!problemId) return;

    const comment = prompt('Enter a comment for closing this problem (optional):');
    if (comment === null) return; // User cancelled

    if (confirm('Are you sure you want to close this problem?')) {
      this.service.closeProblem(problemId, comment || undefined).subscribe({
        next: (updatedProblem: any) => {
          console.log('✅ Problem closed successfully');
          // Update the problem status in both arrays
          const problemsIndex = this.problems.findIndex(p => p.id === problemId);
          if (problemsIndex !== -1) {
            this.problems[problemsIndex].status = updatedProblem.status;
          }
          const filteredIndex = this.filteredProblems.findIndex(p => p.id === problemId);
          if (filteredIndex !== -1) {
            this.filteredProblems[filteredIndex].status = updatedProblem.status;
          }
          alert('Problem closed successfully!');
          this.applyFilters();
        },
        error: (error) => {
          console.error('❌ Error closing problem:', error);
          alert('Error closing problem. Please try again.');
        }
      });
    }
  }

  penalizeAuthor(problem: Problem): void {
    if (!problem.id) return;

    const confirmation = confirm(
      `Are you sure you want to penalize the author?\n\n` +
      `This will:\n` +
      `- Archive the tour "${problem.tourName || 'Tour #' + problem.tourId}"\n` +
      `- Send a notification to the author\n\n` +
      `This action cannot be undone.`
    );

    if (confirmation) {
      this.service.penalizeAuthor(problem.id).subscribe({
        next: (response) => {
          console.log('✅ Author penalized successfully:', response);
          alert('Author penalized and tour archived successfully!');
          // Refresh the problems list
          this.getProblems();
        },
        error: (error) => {
          console.error('❌ Error penalizing author:', error);
          alert('Error penalizing author. Please try again.');
        }
      });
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

  getDaysOld(creationTime: Date | undefined): number {
    if (!creationTime) return 0;
    const now = new Date();
    const created = new Date(creationTime);
    const diffTime = Math.abs(now.getTime() - created.getTime());
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    return diffDays;
  }

  isOlderThanFiveDays(creationTime: Date | undefined): boolean {
    return this.getDaysOld(creationTime) > 5;
  }

  hasDeadlinePassed(deadline: Date | undefined): boolean {
    if (!deadline) return false;
    const now = new Date();
    const deadlineDate = new Date(deadline);
    return now > deadlineDate;
  }

  getDaysUntilDeadline(deadline: Date | undefined): number {
    if (!deadline) return 0;
    const now = new Date();
    const deadlineDate = new Date(deadline);
    const diffTime = deadlineDate.getTime() - now.getTime();
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    return diffDays;
  }

  // Getter methods for statistics
  get pendingProblemsCount(): number {
    return this.filteredProblems.filter(p => p.status === ProblemStatus.Open || p.status === undefined).length;
  }

  get resolvedProblemsCount(): number {
    return this.filteredProblems.filter(p => p.status === ProblemStatus.ResolvedByTourist).length;
  }

  get oldProblemsCount(): number {
    return this.filteredProblems.filter(p => this.isOlderThanFiveDays(p.creationTime) && (p.status === ProblemStatus.Open || p.status === undefined)).length;
  }
}
