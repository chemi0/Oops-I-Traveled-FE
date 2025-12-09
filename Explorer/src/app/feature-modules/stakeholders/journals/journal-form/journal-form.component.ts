import { Component, OnInit } from '@angular/core';
import { FormBuilder, FormGroup } from '@angular/forms';
import { Router, ActivatedRoute } from '@angular/router';
import { StakeholdersService } from '../../stakeholders.service';
import { Journal } from '../../model/journal.model';

@Component({
  selector: 'app-journal-form',
  templateUrl: './journal-form.component.html',
  styleUrls: ['./journal-form.component.css'],
})
export class JournalFormComponent implements OnInit {
  journalForm!: FormGroup;
  isEditMode = false;
  journalId?: number;

  constructor(
    private fb: FormBuilder,
    private stakeholdersService: StakeholdersService,
    private router: Router,
    private route: ActivatedRoute
  ) {}

  ngOnInit(): void {
    this.initForm();
    this.checkMode();
  }

  checkMode(): void {
    if (this.router.url.includes('/edit/')) {
      this.isEditMode = true;

      this.route.params.subscribe((params) => {
        this.journalId = +params['id'];

        this.route.queryParams.subscribe((queryParams) => {
          this.journalForm.patchValue({
            title: queryParams['title'] || '',
            content: queryParams['content'] || '',
          });
        });
      });
    }
  }

  initForm(): void {
    this.journalForm = this.fb.group({
      title: [''],
      content: [''],
    });

    if (!this.isEditMode) {
      this.journalForm.addControl('location', this.fb.control(''));
      this.journalForm.addControl('status', this.fb.control('DRAFT'));
    }
  }

  populateForm(journal: Journal): void {
    console.log('Populating form with:', journal);
    this.journalForm.patchValue({
      title: journal.title || '',
      content: journal.content || '',
    });
  }

  onSubmit(): void {
    const formData = this.journalForm.value;

    if (this.isEditMode && this.journalId) {
      const updateDto = {
        title: formData.title || '',
        content: formData.content || '',
      };

      this.stakeholdersService
        .editJournal(this.journalId, updateDto)
        .subscribe({
          next: () => {
            alert('Dnevnik izmenjen!');
            this.router.navigate(['/journals']);
          },
          error: (error) => console.error('Greška:', error),
        });
    } else {
      console.log('CREATING new journal');
      const formData = this.journalForm.value;

      const newJournal: Journal = {
        id: 0,
        title: formData.title || '',
        location: formData.location || '',
        status: formData.status || 'DRAFT',
        createdAt: new Date().toISOString(),
        userId: 1,
        content: formData.content || '',
      };

      console.log('Sending create:', newJournal);

      this.stakeholdersService.addJournal(newJournal).subscribe({
        next: (response) => {
          console.log('Create successful:', response);
          alert('Dnevnik kreiran!');
          this.router.navigate(['/journals']);
        },
        error: (error) => {
          console.error('Create error:', error);
          alert('Greška pri kreiranju!');
        },
      });
    }
  }

  onCancel(): void {
    this.router.navigate(['/journals']);
  }
}
