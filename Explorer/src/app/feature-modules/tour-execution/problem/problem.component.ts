import { Component, OnInit } from '@angular/core';
import { TourExecutionService } from '../tour-execution.service';
import { Problem, ProblemCategory } from '../model/problem.model';
import { PagedResults } from 'src/app/shared/model/paged-results.model';

@Component({
  selector: 'xp-problem',
  templateUrl: './problem.component.html',
  styleUrls: ['./problem.component.css']
})
export class ProblemComponent implements OnInit {

  problems: Problem[] = [];
  selectedProblem: Problem;
  shouldRenderProblemForm: boolean = false;
  shouldEdit: boolean = false;
  
  constructor(private service: TourExecutionService) { }

  ngOnInit(): void {
    this.getProblems();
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
      },
      error: (error) => {
        console.error('Error loading problems:', error);
      }
    })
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

  getCategoryText(category: ProblemCategory): string {
    switch(category) {
      case ProblemCategory.Safety: return 'Safety';
      case ProblemCategory.Maintenance: return 'Maintenance';
      case ProblemCategory.Other: return 'Other';
      default: return 'Unknown';
    }
  }
}
