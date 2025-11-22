import { Component, OnInit } from '@angular/core';
import { TourExecutionService } from '../tour-execution.service';
import { Problem } from '../model/problem.model';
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
      error: () => {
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

  getPriorityText(priority: number): string {
    switch(priority) {
      case 1: return 'Nizak';
      case 2: return 'Srednji';
      case 3: return 'Visok';
      case 4: return 'Kritičan';
      case 5: return 'Hitno';
      default: return 'Nepoznat';
    }
  }

  getCategoryText(category: string): string {
    switch(category) {
      case 'Safety': return 'Bezbednost';
      case 'Maintenance': return 'Održavanje';
      case 'Other': return 'Ostalo';
      default: return category;
    }
  }
}
