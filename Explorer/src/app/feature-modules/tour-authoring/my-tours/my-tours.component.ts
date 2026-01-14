import { Component } from '@angular/core';
import { Router } from '@angular/router';
import { ToursListComponent } from '../tours-list/tours-list.component';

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

  onCreateTour(): void {
    this.router.navigate(['/tour-form']);
  }

  onCreateBundle(): void {
  this.router.navigate(['/bundle/new']); // ruta ka formi za kreiranje bundle-a
}

}
