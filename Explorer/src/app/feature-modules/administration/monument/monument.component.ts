import { Component, OnInit } from '@angular/core';
import { AdministrationService } from '../administration.service';
import * as L from 'leaflet';
import { Monument } from '../model/monument.model';

@Component({
  selector: 'xp-monument',
  templateUrl: './monument.component.html',
  styleUrls: ['./monument.component.css']
})
export class MonumentComponent implements OnInit {
  monuments: Monument[] = [];
  shouldEdit: boolean = false;
  showForm: boolean = false;
  selectedMonument: Monument | null = null;
  
  constructor(private administrationService: AdministrationService) { }

  ngOnInit(): void {
    this.loadMonuments();
  }

  loadMonuments(): void {
    this.administrationService.getMonuments().subscribe({
      next: (data: Monument[]) => {
        this.monuments = data;
        if (this.showForm) {
          this.showForm = false;
          this.selectedMonument = null;
        }
      },
      error: (err) => {
        console.error('Error fetching monuments:', err);
      }
    });
  }

  addMonument(): void {
    this.selectedMonument = null;
    this.shouldEdit = false;
    this.showForm = true;
  }

  editMonument(monument: Monument): void {
    this.shouldEdit = true;
    this.selectedMonument = monument;
    this.showForm = true;
  }

  deleteMonument(id: number): void {
    this.administrationService.deleteMonument(id).subscribe({
      next: () => {
        this.loadMonuments();
      },
      error: (err) => {
        console.error('Error deleting monument:', err);
      }
    });
  }

}
