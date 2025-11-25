import { Component, EventEmitter, Input, OnChanges, Output } from '@angular/core';
import { FormControl, FormGroup, Validators } from '@angular/forms';
import { Problem, ProblemCategory } from '../model/problem.model';
import { TourExecutionService } from '../tour-execution.service';

@Component({
  selector: 'xp-problem-form',
  templateUrl: './problem-form.component.html',
  styleUrls: ['./problem-form.component.css']
})
export class ProblemFormComponent implements OnChanges {

  @Output() problemUpdated = new EventEmitter<null>();
  @Input() problem: Problem;
  @Input() shouldEdit: boolean = false;

  categories = [
    { value: ProblemCategory.Safety, label: 'Bezbednost' },
    { value: ProblemCategory.Maintenance, label: 'Održavanje' },
    { value: ProblemCategory.Other, label: 'Ostalo' }
  ];

  priorities = [
    { value: 1, label: 'Nizak' },
    { value: 2, label: 'Srednji' },
    { value: 3, label: 'Visok' },
    { value: 4, label: 'Kritičan' },
    { value: 5, label: 'Hitno' }
  ];

  constructor(private service: TourExecutionService) {
  }

  ngOnChanges(): void {
    this.problemForm.reset();
    if(this.shouldEdit) {
      this.problemForm.patchValue({
        tourId: this.problem.tourId.toString(),
        category: this.problem.category,
        priority: this.problem.priority.toString(),
        description: this.problem.description
      });
    }
  }

  problemForm = new FormGroup({
    tourId: new FormControl('', [Validators.required, Validators.min(1)]),
    category: new FormControl('', [Validators.required]),
    priority: new FormControl('', [Validators.required]),
    description: new FormControl('', [Validators.required]),
  });

  addProblem(): void {
    const problem: Problem = {
      tourId: Number(this.problemForm.value.tourId) || 0,
      creatorId: 1, // TODO: Ovo treba da se uzme iz trenutno ulogovanog korisnika
      category: (this.problemForm.value.category as ProblemCategory) || ProblemCategory.Other,
      priority: Number(this.problemForm.value.priority) || 1,
      description: this.problemForm.value.description || "",
      creationTime: new Date()
    };
    this.service.addProblem(problem).subscribe({
      next: () => { this.problemUpdated.emit() }
    });
  }

  updateProblem(): void {
    const problem: Problem = {
      tourId: Number(this.problemForm.value.tourId) || 0,
      creatorId: this.problem.creatorId,
      category: (this.problemForm.value.category as ProblemCategory) || ProblemCategory.Other,
      priority: Number(this.problemForm.value.priority) || 1,
      description: this.problemForm.value.description || "",
      creationTime: this.problem.creationTime
    };
    problem.id = this.problem.id;
    this.service.updateProblem(problem).subscribe({
      next: () => { this.problemUpdated.emit();}
    });
  }
}
