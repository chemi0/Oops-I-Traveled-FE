import { Component, EventEmitter, Input, OnChanges, Output } from '@angular/core';
import { FormControl, FormGroup, Validators } from '@angular/forms';
import { Problem, ProblemCategory } from '../model/problem.model';
import { StakeholdersService } from '../stakeholders.service';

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
    { value: ProblemCategory.Safety as number, label: 'Safety' },
    { value: ProblemCategory.Maintenance as number, label: 'Maintenance' },
    { value: ProblemCategory.Other as number, label: 'Other' }
  ];

  priorities = [
    { value: 1, label: 'Low' },
    { value: 2, label: 'Medium' },
    { value: 3, label: 'High' },
    { value: 4, label: 'Critical' },
    { value: 5, label: 'Urgent' }
  ];

  constructor(private service: StakeholdersService) {
  }

  ngOnChanges(): void {
    this.problemForm.reset();
    if(this.shouldEdit) {
      console.log('Editing problem with category:', this.problem.category);
      this.problemForm.patchValue({
        tourId: this.problem.tourId.toString(),
        category: Number(this.problem.category),
        priority: this.problem.priority,
        description: this.problem.description
      });
      console.log('Form category value after patch:', this.problemForm.get('category')?.value);
    }
  }

  problemForm = new FormGroup({
    tourId: new FormControl('', [Validators.required, Validators.min(1)]),
    category: new FormControl<number | null>(null, [Validators.required]),
    priority: new FormControl<number | null>(null, [Validators.required]),
    description: new FormControl('', [Validators.required]),
  });

  addProblem(): void {
    if (this.problemForm.invalid) {
      return;
    }

    const problem: Problem = {
      tourId: Number(this.problemForm.value.tourId) || 0,
      category: this.problemForm.value.category as ProblemCategory ?? ProblemCategory.Other,
      priority: Number(this.problemForm.value.priority) || 1,
      description: this.problemForm.value.description || ""
    };
    
    this.service.addProblem(problem).subscribe({
      next: (response) => { 
        this.problemForm.reset();
        this.problemUpdated.emit();
      },
      error: (error) => {
        console.error('Error adding problem:', error);
      }
    });
  }

  updateProblem(): void {
    if (this.problemForm.invalid) {
      return;
    }

    const problem: Problem = {
      id: this.problem.id,
      tourId: Number(this.problemForm.value.tourId) || 0,
      category: this.problemForm.value.category as ProblemCategory ?? ProblemCategory.Other,
      priority: Number(this.problemForm.value.priority) || 1,
      description: this.problemForm.value.description || ""
    };
    
    console.log('Updating problem with category:', problem.category);
    
    this.service.updateProblem(problem).subscribe({
      next: (response) => {
        console.log('Update response:', response);
        this.problemUpdated.emit();
      },
      error: (error) => {
        console.error('Error updating problem:', error);
      }
    });
  }
}
