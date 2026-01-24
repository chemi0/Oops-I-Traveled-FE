import { Component, Inject } from '@angular/core';
import { MAT_DIALOG_DATA, MatDialogRef } from '@angular/material/dialog';

@Component({
  selector: 'app-create-journal-confirm-dialog',
  template: `
    <h2 mat-dialog-title>Create journal</h2>
    <mat-dialog-content>
      Do you want to create a new journal on this location?
    </mat-dialog-content>
    <mat-dialog-actions align="end">
      <button mat-button (click)="close(false)">Cancel</button>
      <button mat-raised-button color="primary" (click)="close(true)">Yes</button>
    </mat-dialog-actions>
  `
})
export class CreateJournalConfirmDialog {
  constructor(
    private ref: MatDialogRef<CreateJournalConfirmDialog>,
    @Inject(MAT_DIALOG_DATA) public data: { lat: number; lng: number }
  ) {}

  close(result: boolean) {
    this.ref.close(result);
  }
}
