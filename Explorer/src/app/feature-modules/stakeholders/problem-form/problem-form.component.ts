import { Component, EventEmitter, Input, OnChanges, Output, OnInit } from '@angular/core';
import { FormControl, FormGroup, Validators } from '@angular/forms';
import { Problem, ProblemCategory } from '../model/problem.model';
import { StakeholdersService } from '../stakeholders.service';
import { TourPurchaseTokenService } from '../../shopping-cart/services/tour-purchase-token.service';
import { TourService } from '../../tour-authoring/tour-authoring.service';
import { Tour } from '../../tour-authoring/model/tour.model';
import { forkJoin } from 'rxjs';

@Component({
  selector: 'xp-problem-form',
  templateUrl: './problem-form.component.html',
  styleUrls: ['./problem-form.component.css']
})
export class ProblemFormComponent implements OnChanges, OnInit {

  @Output() problemUpdated = new EventEmitter<null>();
  @Input() problem: Problem;
  @Input() shouldEdit: boolean = false;

  purchasedTours: Tour[] = [];
  isLoadingTours: boolean = true;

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

  constructor(
    private service: StakeholdersService,
    private tokenService: TourPurchaseTokenService,
    private tourService: TourService
  ) {}

  ngOnInit(): void {
    this.loadPurchasedTours();
  }

  loadPurchasedTours(): void {
    this.isLoadingTours = true;
    this.tokenService.getMyTokens().subscribe({
      next: (tokens) => {
        const tourIds = tokens.map(token => token.tourId);
        
        if (tourIds.length === 0) {
          this.purchasedTours = [];
          this.isLoadingTours = false;
          return;
        }

        const tourRequests = tourIds.map(id => this.tourService.getTourById(id));
        
        forkJoin(tourRequests).subscribe({
          next: (tours) => {
            this.purchasedTours = tours;
            this.isLoadingTours = false;
          },
          error: (error) => {
            console.error('Error loading tour details:', error);
            this.isLoadingTours = false;
          }
        });
      },
      error: (error) => {
        console.error('Error loading purchased tokens:', error);
        this.isLoadingTours = false;
      }
    });
  }

  ngOnChanges(): void {
    this.problemForm.reset();
    if(this.shouldEdit) {
      console.log('Editing problem with category:', this.problem.category);
      this.problemForm.patchValue({
        tourId: this.problem.tourId,
        category: Number(this.problem.category),
        priority: this.problem.priority,
        description: this.problem.description
      });
      console.log('Form category value after patch:', this.problemForm.get('category')?.value);
    }
  }

  problemForm = new FormGroup({
    tourId: new FormControl<number | null>(null, [Validators.required]),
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
