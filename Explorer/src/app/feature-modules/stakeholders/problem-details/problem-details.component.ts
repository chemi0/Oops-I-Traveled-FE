import { Component, OnInit } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { StakeholdersService } from '../stakeholders.service';
import { Problem, ProblemMessage, ProblemStatus } from '../model/problem.model';
import { FormControl, FormGroup, Validators } from '@angular/forms';
import { AuthService } from 'src/app/infrastructure/auth/auth.service';

@Component({
  selector: 'xp-problem-details',
  templateUrl: './problem-details.component.html',
  styleUrls: ['./problem-details.component.css']
})
export class ProblemDetailsComponent implements OnInit {
  problem: Problem | null = null;
  messages: ProblemMessage[] = [];
  currentUserId: number = 0;
  currentUserRole: string = '';
  
  messageForm = new FormGroup({
    content: new FormControl('', [Validators.required, Validators.minLength(1)])
  });

  ProblemStatus = ProblemStatus;

  constructor(
    private route: ActivatedRoute,
    private router: Router,
    private service: StakeholdersService,
    private authService: AuthService
  ) {}

  ngOnInit(): void {
    const problemId = Number(this.route.snapshot.paramMap.get('id'));
    this.currentUserId = this.authService.user$.value.id;
    this.currentUserRole = this.authService.user$.value.role;
    
    this.loadProblem(problemId);
    this.loadMessages(problemId);
  }

  loadProblem(problemId: number): void {
    this.service.getProblemById(problemId).subscribe({
      next: (problem) => {
        this.problem = problem;
        console.log('✅ Problem loaded:', problem);
      },
      error: (error) => {
        console.error('❌ Error loading problem:', error);
        alert('Failed to load problem details');
      }
    });
  }

  loadMessages(problemId: number): void {
    this.service.getProblemMessages(problemId).subscribe({
      next: (messages) => {
        this.messages = messages;
        console.log('✅ Messages loaded:', messages.length, 'messages');
      },
      error: (error) => {
        console.error('❌ Error loading messages:', error);
      }
    });
  }

  sendMessage(): void {
    if (this.messageForm.valid && this.problem) {
      const content = this.messageForm.value.content || '';
      this.service.addProblemMessage(this.problem.id!, content).subscribe({
        next: (message) => {
          console.log('✅ Message sent:', message);
          this.messages.push(message);
          this.messageForm.reset();
        },
        error: (error) => {
          console.error('❌ Error sending message:', error);
          alert('Failed to send message');
        }
      });
    }
  }

  markAsResolved(): void {
    if (this.problem && confirm('Are you sure you want to mark this problem as resolved?')) {
      this.service.changeProblemStatus(this.problem.id!, ProblemStatus.ResolvedByTourist, 'Problem resolved').subscribe({
        next: (updatedProblem) => {
          console.log('✅ Problem marked as resolved');
          this.problem = updatedProblem;
          alert('Problem marked as resolved');
        },
        error: (error) => {
          console.error('❌ Error marking as resolved:', error);
          alert('Failed to mark problem as resolved');
        }
      });
    }
  }

  markAsUnresolved(): void {
    if (this.problem) {
      const comment = prompt('Please provide a comment explaining why the problem is not resolved:');
      if (comment) {
        this.service.changeProblemStatus(this.problem.id!, ProblemStatus.Unresolved, comment).subscribe({
          next: (updatedProblem) => {
            console.log('✅ Problem marked as unresolved');
            this.problem = updatedProblem;
            alert('Problem marked as unresolved');
          },
          error: (error) => {
            console.error('❌ Error marking as unresolved:', error);
            alert('Failed to mark problem as unresolved');
          }
        });
      }
    }
  }

  isAuthor(): boolean {
    return this.problem?.authorId === this.currentUserId;
  }

  isTourist(): boolean {
    return this.problem?.creatorId === this.currentUserId;
  }

  isAdmin(): boolean {
    return this.currentUserRole === 'administrator';
  }

  canMarkStatus(): boolean {
    return this.isTourist() && this.problem?.status === ProblemStatus.Open;
  }

  goBack(): void {
    // Navigate to appropriate list based on user role
    if (this.currentUserRole === 'administrator') {
      this.router.navigate(['/admin-problems']);
    } else if (this.currentUserRole === 'author') {
      this.router.navigate(['/author-problems']);
    } else {
      this.router.navigate(['/problems']);
    }
  }

  getStatusText(status: ProblemStatus | undefined): string {
    switch (status) {
      case ProblemStatus.Open: return 'Open';
      case ProblemStatus.ResolvedByTourist: return 'Resolved';
      case ProblemStatus.Unresolved: return 'Unresolved';
      default: return 'Unknown';
    }
  }

  getCategoryText(category: number | undefined): string {
    switch (category) {
      case 0: return 'Safety';
      case 1: return 'Maintenance';
      case 2: return 'Other';
      default: return 'Unknown';
    }
  }

  getPriorityText(priority: number | undefined): string {
    switch (priority) {
      case 1: return 'Low';
      case 2: return 'Medium';
      case 3: return 'High';
      case 4: return 'Critical';
      case 5: return 'Urgent';
      default: return 'Unknown';
    }
  }

  formatDate(date: Date | undefined): string {
    if (!date) return '';
    return new Date(date).toLocaleString();
  }

  isDeadlinePassed(): boolean {
    if (!this.problem?.deadline) return false;
    const now = new Date();
    const deadline = new Date(this.problem.deadline);
    return now > deadline;
  }
}

