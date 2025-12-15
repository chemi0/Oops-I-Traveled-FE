import { Component, Inject } from '@angular/core';
import { MatDialogRef, MAT_DIALOG_DATA } from '@angular/material/dialog';

@Component({
  selector: 'xp-set-deadline-dialog',
  templateUrl: './set-deadline-dialog.component.html',
  styleUrls: ['./set-deadline-dialog.component.css']
})
export class SetDeadlineDialogComponent {
  selectedDate: Date | null = null;
  minDate: Date = new Date();

  constructor(
    public dialogRef: MatDialogRef<SetDeadlineDialogComponent>,
    @Inject(MAT_DIALOG_DATA) public data: { problemId: number, tourName: string }
  ) {
    
    this.minDate.setDate(this.minDate.getDate() + 1);
  }

  onCancel(): void {
    this.dialogRef.close();
  }

  onConfirm(): void {
    if (this.selectedDate) {
      this.dialogRef.close(this.selectedDate);
    }
  }
}
