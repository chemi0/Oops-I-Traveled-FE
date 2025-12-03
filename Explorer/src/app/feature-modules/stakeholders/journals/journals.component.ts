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
        this.journals = result.results || result; // Zavisno od strukture odgovora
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

  viewJournal(journal: Journal): void {
    alert(
      `Naslov: ${journal.title}\n\n` +
        `Lokacija: ${journal.location}\n` +
        `Datum: ${new Date(journal.createdAt).toLocaleDateString()}\n` +
        `Status: ${this.getStatusText(journal.status)}\n\n` +
        `Sadržaj:\n${journal.content || '(nema sadržaja)'}`
    );
  }

  deleteJournal(id: number): void {
    if (confirm('Da li ste sigurni da želite da obrišete ovaj dnevnik?')) {
      this.stakeholdersService.deleteJournal(id).subscribe({
        next: () => {
          console.log('Dnevnik obrisan');
          // Osveži listu nakon brisanja
          this.loadJournals();
        },
        error: (error) => {
          console.error('Greška pri brisanju dnevnika:', error);
          alert('Došlo je do greške pri brisanju dnevnika.');
        },
      });
    }
  }

  getStatusText(status: string): string {
    const statusMap: { [key: string]: string } = {
      DRAFT: 'Skica',
      FINISHED: 'Završeno',
    };
    return statusMap[status] || status;
  }

  trackByJournalId(index: number, journal: Journal): number {
    return journal.id;
  }
}
