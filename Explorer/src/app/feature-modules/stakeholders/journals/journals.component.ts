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

  constructor(
    private journalService: StakeholdersService,
    private router: Router
  ) {}

  getStatusText(status: string): string {
    const statusMap: { [key: string]: string } = {
      DRAFT: 'Skica',
      FINISHED: 'Završeno',
    };
    return statusMap[status] || status;
  }

  ngOnInit(): void {
    this.loadJournals();
  }

  loadJournals(): void {
    this.journalService.getMyJournals().subscribe((result) => {
      this.journals = result.results;
    });
  }

  addJournal(): void {
    this.router.navigate(['/journals/new']);
  }

  editJournal(journal: Journal): void {
    this.router.navigate(['/journals/edit', journal.id], {
      state: { journal: journal },
    });
  }

  deleteJournal(id: number): void {
    if (confirm('Da li ste sigurni da želite da obrišete ovaj dnevnik?')) {
      this.journalService.deleteJournal(id).subscribe(() => {
        this.loadJournals();
      });
    }
  }
}
