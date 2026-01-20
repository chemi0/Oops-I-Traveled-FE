// src/app/feature-modules/stakeholders/journals/journals.component.ts
import { Component, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { StakeholdersService } from '../stakeholders.service';
import { Journal } from '../model/journal.model';

@Component({
  selector: 'app-journal',
  templateUrl: './journals.component.html',
  styleUrls: ['./journals.component.css'],
})
export class JournalComponent implements OnInit {
  journals: Journal[] = [];
  isLoading = true;
  errorMessage = '';

  constructor(
    private stakeholdersService: StakeholdersService,
    private router: Router
  ) {}

  ngOnInit(): void {
    this.loadJournals();
  }

  loadJournals(): void {
    this.isLoading = true;
    this.errorMessage = '';

    this.stakeholdersService.getMyJournals().subscribe({
      next: (result) => {
        this.journals = (result as any).results || (result as any);
        this.isLoading = false;
        console.log('Dnevnici učitani:', this.journals);
      },
      error: (error) => {
        console.error('Greška pri učitavanju dnevnika:', error);
        this.errorMessage = 'Došlo je do greške pri učitavanju dnevnika.';
        this.isLoading = false;

        // Ako je prazan odgovor, postavi prazan niz
        this.journals = [];
      },
    });
  }

  addJournal(): void {
    this.router.navigate(['/journals/new']);
  }

  editJournal(journal: Journal): void {
    this.router.navigate(['/journals/edit', journal.id], {
      queryParams: {
        title: journal.title,
        content: journal.content,
      },
    });
  }

  
  openJournal(journal: Journal): void {
    this.router.navigate(['/journals', journal.id], {
      state: { journal }
    });
  }

  deleteJournal(id: number): void {
    if (confirm('Are you sure you want to delete this journal?')) {
      this.stakeholdersService.deleteJournal(id).subscribe({
        next: () => {
          console.log('Journal deleted successfully.');
          // Osveži listu nakon brisanja
          this.loadJournals();
        },
        error: (error) => {
          console.error('Error deleting journal:', error);
          alert('An error occurred while deleting the journal.');
        },
      });
    }
  }

  isDraft(j: Journal): boolean {
    // podrži i string i broj (zbog raznih mapiranja)
    return j.status === 'Draft' || j.status === 'DRAFT' || j.status === 0;
  }

publishJournal(id: number): void {
  const ok = confirm(
    'NOTE:\nPublishing will make this journal PUBLIC and create a BLOG POST.\n\nDo you want to continue?'
  );
  if (!ok) return;

  this.stakeholdersService.publishJournal(id).subscribe({
    next: () => {
      alert('Journal published successfully.');
      this.loadJournals();
    },
    error: (err) => {
      console.error('Publish error:', err);
      alert('Publish failed.');
    },
  });
}


  getStatusText(status: any): string {
    // ako dodje broj
    if (status === 0) return 'Draft';
    if (status === 1) return 'Finished';
    if (status === 2) return 'Published';

    // ako dodje string
    const s = status?.toString().toLowerCase();
    if (s === 'draft') return 'Draft';
    if (s === 'finished') return 'Finished';
    if (s === 'published') return 'Published';

    return 'Draft';
  }


  trackByJournalId(index: number, journal: Journal): number {
    return journal.id;
  }
}
