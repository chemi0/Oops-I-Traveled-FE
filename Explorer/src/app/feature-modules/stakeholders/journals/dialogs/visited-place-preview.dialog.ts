import { Component, Inject } from '@angular/core';
import { MAT_DIALOG_DATA, MatDialogRef } from '@angular/material/dialog';
import { Router } from '@angular/router';
import { Journal } from '../../model/journal.model';

@Component({
  selector: 'app-visited-place-preview-dialog',
  template: `
    <h2 mat-dialog-title>Journals on this location</h2>

    <mat-dialog-content>
      <div *ngFor="let j of data.journals" style="margin-bottom: 12px;">
        <div style="font-weight:600">{{ j.title || 'Untitled journal' }}</div>
        <div style="font-size:12px; color:#777">{{ j.createdAt | date:'dd.MM.yyyy. HH:mm' }}</div>

        <button mat-stroked-button color="primary" (click)="open(j.id)" style="margin-top:6px">
          Open journal
        </button>
        <hr />
      </div>
    </mat-dialog-content>

    <mat-dialog-actions align="end">
      <button mat-button (click)="close()">Close</button>
    </mat-dialog-actions>
  `
})
export class VisitedPlacePreviewDialog {
  constructor(
    @Inject(MAT_DIALOG_DATA) public data: { journals: Journal[] },
    private router: Router,
    private ref: MatDialogRef<VisitedPlacePreviewDialog>
  ) {}

  open(id: number) {
    this.ref.close();
    this.router.navigate(['/journals', id]);
  }

  close() {
    this.ref.close();
  }
}
