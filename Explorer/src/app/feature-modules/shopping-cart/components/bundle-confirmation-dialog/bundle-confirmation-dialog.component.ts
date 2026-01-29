import { Component, Inject } from '@angular/core';
import { MAT_DIALOG_DATA, MatDialogRef } from '@angular/material/dialog';

export interface BundleConfirmationData {
  bundleName: string;
  tourNames: string[];
}

@Component({
  selector: 'app-bundle-confirmation-dialog',
  templateUrl: './bundle-confirmation-dialog.component.html',
  styleUrls: ['./bundle-confirmation-dialog.component.css']
})
export class BundleConfirmationDialogComponent {
  constructor(
    @Inject(MAT_DIALOG_DATA) public data: BundleConfirmationData,
    private dialogRef: MatDialogRef<BundleConfirmationDialogComponent>
  ) {}

  cancel(): void {
    this.dialogRef.close(false);
  }

  confirm(): void {
    this.dialogRef.close(true);
  }
}
