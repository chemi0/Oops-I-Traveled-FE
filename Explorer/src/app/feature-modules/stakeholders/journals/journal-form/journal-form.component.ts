// src/app/feature-modules/stakeholders/journals/journal-form/journal-form.component.ts
import { Component, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { Router } from '@angular/router';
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
    private router: Router
  ) {}

  ngOnInit(): void {
    this.initForm();

    // Proveri URL za edit mode
    const currentUrl = this.router.url;
    this.isEditMode = currentUrl.includes('/edit/');

    if (this.isEditMode) {
      // Za sada hardkodovano - u praksi bi se dobijalo preko state ili servisa
      this.journalId = 1; // Zamijeni sa pravim ID-jem
      // this.loadJournalForEdit(this.journalId);
    }
  }

  initForm(): void {
    this.journalForm = this.fb.group({
      title: ['', [Validators.required, Validators.minLength(3)]],
      location: ['', [Validators.required]],
      status: ['DRAFT', [Validators.required]],
      content: [''],
    });
  }

  // loadJournalForEdit(id: number): void {
  //   this.stakeholdersService.getJournalById(id).subscribe(journal => {
  //     this.journalId = journal.id;
  //     this.populateForm(journal);
  //   });
  // }

  populateForm(journal: Journal): void {
    this.journalForm.patchValue({
      title: journal.title,
      location: journal.location,
      status: journal.status,
      content: journal.content,
    });
  }

  onSubmit(): void {
    if (this.journalForm.valid) {
      const journalData = this.journalForm.value;
      const currentUserId = 1;
      const currentDate = new Date().toISOString();

      if (this.isEditMode && this.journalId) {
        const updatedJournal: Journal = {
          ...journalData,
          id: this.journalId,
          createdAt: currentDate,
          userId: currentUserId,
        };

        this.stakeholdersService.editJournal(updatedJournal).subscribe({
          next: () => {
            this.router.navigate(['/journals']);
          },
          error: (error: any) => {
            console.error('Greška pri ažuriranju dnevnika:', error);
            alert('Došlo je do greške prilikom ažuriranja dnevnika.');
          },
        });
      } else {
        const newJournal: Journal = {
          ...journalData,
          id: 0,
          createdAt: currentDate,
          userId: currentUserId,
        };

        this.stakeholdersService.addJournal(newJournal).subscribe({
          next: () => {
            this.router.navigate(['/journals']);
          },
          error: (error: any) => {
            console.error('Greška pri kreiranju dnevnika:', error);
            alert('Došlo je do greške prilikom kreiranja dnevnika.');
          },
        });
      }
    } else {
      Object.keys(this.journalForm.controls).forEach((key) => {
        const control = this.journalForm.get(key);
        control?.markAsTouched();
      });
    }
  }

  onCancel(): void {
    if (
      confirm(
        'Da li ste sigurni da želite da napustite formu? Nesačuvane promene će biti izgubljene.'
      )
    ) {
      this.router.navigate(['/journals']);
    }
  }
}
