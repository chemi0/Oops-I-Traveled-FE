import { Component, OnInit } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { StakeholdersService } from '../../stakeholders.service';
import { Journal, CollaboratorDto } from '../../model/journal.model';
import { SafeHtml } from '@angular/platform-browser';
import { BlogService } from 'src/app/feature-modules/blog/blog.service';
import { FormControl, Validators } from '@angular/forms';

@Component({
  selector: 'app-journal-details',
  templateUrl: './journal-details.component.html',
  styleUrls: ['./journal-details.component.css'],
})
export class JournalDetailsComponent implements OnInit {
  journal?: Journal;
  htmlContent?: SafeHtml;
  isLoading = true;
  collabUsername = new FormControl('', [Validators.required, Validators.minLength(2)]);
  collabLoading = false;

  constructor(
    private route: ActivatedRoute,
    private router: Router,
    private stakeholdersService: StakeholdersService,
    private blogService: BlogService
  ) {}

  ngOnInit(): void {
    const navState = history.state?.journal as Journal | undefined;
    if (navState) {
      this.journal = navState;
      this.blogService.getMarkedHtml(this.journal.content ?? '')
        .then(html => this.htmlContent = html);
      this.isLoading = false;
      return;
    }

    // fallback ako user refreshuje /journals/:id
    const id = Number(this.route.snapshot.paramMap.get('id'));
    this.stakeholdersService.getMyJournals().subscribe({
      next: (res: any) => {
        const list: Journal[] = res.results || res;
        this.journal = list.find(j => j.id === id);
        this.isLoading = false;
        
        if (!this.journal) {
        this.router.navigate(['/journals']);
        return;
        }

        this.blogService.getMarkedHtml(this.journal.content ?? '')
        .then(html => this.htmlContent = html);
      },
      error: () => {
        this.isLoading = false;
        this.router.navigate(['/journals']);
      },
    });
  }

  back(): void {
    this.router.navigate(['/journals']);
  }

  edit(): void {
    if (!this.journal) return;
    this.router.navigate(['/journals/edit', this.journal.id], {
      queryParams: { title: this.journal.title, content: this.journal.content },
    });
  }

  delete(): void {
    if (!this.journal) return;
    const ok = confirm('Obrisati dnevnik?');
    if (!ok) return;

    this.stakeholdersService.deleteJournal(this.journal.id).subscribe({
      next: () => this.router.navigate(['/journals']),
      error: () => alert('Error deleting journal.'),
    });
  }

  publish(): void {
    if (!this.journal) return;
    const ok = confirm('PUBLISHING WILL MAKE THIS JOURNAL PUBLIC AND CREATE A BLOG POST.\n\nContinue?');
    if (!ok) return;

    this.stakeholdersService.publishJournal(this.journal.id).subscribe({
      next: () => {
        alert('Publish succeeded.');
        this.router.navigate(['/journals']);
      },
      error: () => alert('Publish failed.'),
    });
  }

  isDraft(): boolean {
    const s: any = this.journal?.status;
    return s === 'Draft' || s === 'DRAFT' || s === 0;
  }

  getStatusText(status: any): string {
    if (status === 0) return 'Draft';
    if (status === 1) return 'Finished';
    if (status === 2) return 'Published';

    const s = status?.toString().toLowerCase();
    if (s === 'draft') return 'Draft';
    if (s === 'finished') return 'Finished';
    if (s === 'published') return 'Published';

    return 'Draft';
  }

  getLocationText(): string {
    const j: any = this.journal;
    return (j?.locationName ?? j?.location ?? '—');
 }   

  getImages(): string[] {
  return this.journal?.images ?? [];
  }

  getVideos(): string[] {
  return this.journal?.videos ?? [];
  }


    
  get canManageCollabs(): boolean {
    return !!this.journal?.canManageCollaborators;
  }

  get collaborators(): CollaboratorDto[] {
    return this.journal?.collaborators ?? [];
  }

  addCollaborator(): void {
    if (!this.journal) return;
    if (!this.canManageCollabs) return;

    const username = (this.collabUsername.value ?? '').trim();
    if (!username) return;

    this.collabLoading = true;

    this.stakeholdersService.addJournalCollaborator(this.journal.id, username).subscribe({
      next: (updated) => {
        this.journal = updated;
        this.collabUsername.setValue('');
        this.collabLoading = false;
      },
      error: (err) => {
        console.error(err);
        alert(err?.error?.message || 'Failed to add collaborator.');
        this.collabLoading = false;
      }
    });
  }

  removeCollaborator(userId: number): void {
    if (!this.journal) return;
    if (!this.canManageCollabs) return;

    const ok = confirm('Remove collaborator?');
    if (!ok) return;

    this.collabLoading = true;

    this.stakeholdersService.removeJournalCollaborator(this.journal.id, userId).subscribe({
      next: (updated) => {
        this.journal = updated;
        this.collabLoading = false;
      },
      error: (err) => {
        console.error(err);
        alert(err?.error?.message || 'Failed to remove collaborator.');
        this.collabLoading = false;
      }
    });
  }
      
}
