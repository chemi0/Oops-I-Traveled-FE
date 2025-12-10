import { Component } from '@angular/core';
import { Router } from '@angular/router';
import { ToursListComponent } from '../tours-list/tours-list.component';

@Component({
  selector: 'xp-my-tours',
  templateUrl: './my-tours.component.html',
  styleUrls: ['./my-tours.component.css'],
  // standalone: true,
  // imports: [
  // CommonModule,
  // ReactiveFormsModule,
  // MatCardModule,
  // MatFormFieldModule,
  // MatInputModule,
  // MatButtonModule,
  // MatIconModule,
  // MatSelectModule,
  // MatTableModule,
  // MatChipsModule,
  // MatSnackBarModule,
  // MatTooltipModule,
  // MatDialogModule,
  //   ToursListComponent
  // ]
})
export class MyToursComponent {

  constructor(private router: Router) { }

  onCreateTour(): void {
    this.router.navigate(['/tour-form']);
  }
}
