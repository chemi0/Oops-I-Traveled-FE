import { Component, OnInit } from '@angular/core';
import { AdministrationService } from '../administration.service';
import { Facility } from '../model/facility.model';
import { PagedResults } from 'src/app/shared/model/paged-results.model';

@Component({
  selector: 'xp-facility',
  templateUrl: './facility.component.html',
  styleUrls: ['./facility.component.css']
})
export class FacilityComponent implements OnInit {

  facilities: Facility[] = [];
  selectedFacility: Facility;
  shouldRenderFacilityForm: boolean = false;
  shouldEdit: boolean = false;
  
  constructor(private service: AdministrationService) { }

  ngOnInit(): void {
    this.getFacilities();
  }
  
  deleteFacility(id: number): void {
    this.service.deleteFacility(id).subscribe({
      next: () => {
        this.getFacilities();
      }
    })
  }

  getFacilities(): void {
    this.service.getFacilities().subscribe({
      next: (result: PagedResults<Facility>) => {
        this.facilities = result.results;
      }
    })
  }

  onEditClicked(facility: Facility): void {
    this.selectedFacility = facility;
    this.shouldRenderFacilityForm = true;
    this.shouldEdit = true;
  }

  onAddClicked(): void {
    this.shouldEdit = false;
    this.shouldRenderFacilityForm = true;
  }

  getCategoryName(category: number): string {
    const categories = ['WC', 'Restaurant', 'Parking', 'Other'];
    return categories[category] || 'Unknown';
  }
}