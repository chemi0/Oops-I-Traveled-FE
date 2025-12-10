import { Component } from '@angular/core';
import { ToursListComponent } from '../tours-list/tours-list.component';
import { Router } from '@angular/router';

@Component({
  selector: 'xp-my-tours',
  templateUrl: './my-tours.component.html',
  styleUrls: ['./my-tours.component.css'],
})
export class MyToursComponent {
  constructor(
    private router: Router
  ) {}

  newTour(): void{
    this.router.navigate(['/tour/new']);
  }
}
