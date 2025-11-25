import { Component, OnInit } from '@angular/core';
import { TourExecutionService } from '../tour-execution.service';
import { PersonEquipment, Equipment } from '../model/personEquipment.model';
import { PagedResults } from 'src/app/shared/model/paged-results.model';

@Component({
  selector: 'xp-person-equipment',
  templateUrl: './personEquipment.component.html',
  styleUrls: ['./personEquipment.component.css']
})
export class PersonEquipmentComponent implements OnInit {

  availableEquipment: Equipment[] = [];
  myEquipment: PersonEquipment[] = [];
  selectedEquipment: Set<number> = new Set();
  personId: number = 1; // This should come from authentication service
  
  constructor(private service: TourExecutionService) { }

  ngOnInit(): void {
    this.loadAvailableEquipment();
    this.loadMyEquipment();
  }

  loadAvailableEquipment(): void {
    this.service.getAvailableEquipment().subscribe({
      next: (result: PagedResults<PersonEquipment>) => {
        // Extract equipment from PersonEquipment objects
        this.availableEquipment = result.results
          .map(pe => pe.equipment)
          .filter(equipment => equipment != null) as Equipment[];
        
        // Initialize selected equipment based on what user already has
        this.initializeSelectedEquipment();
      },
      error: (error) => {
        console.error('Error loading available equipment:', error);
      }
    });
  }

  loadMyEquipment(): void {
    this.service.GetPersonEquipment(this.personId).subscribe({
      next: (result: PagedResults<PersonEquipment>) => {
        this.myEquipment = result.results;
        this.initializeSelectedEquipment();
      },
      error: (error) => {
        console.error('Error loading my equipment:', error);
      }
    });
  }

  initializeSelectedEquipment(): void {
    this.selectedEquipment.clear();
    this.myEquipment.forEach(pe => {
      if (pe.equipmentId) {
        this.selectedEquipment.add(pe.equipmentId);
      }
    });
  }

  toggleEquipment(equipment: Equipment): void {
    if (!equipment.id) return;

    if (this.selectedEquipment.has(equipment.id)) {
      // Remove equipment
      this.removeEquipment(equipment.id);
    } else {
      // Add equipment
      this.addEquipment(equipment.id);
    }
  }

  addEquipment(equipmentId: number): void {
    const newPersonEquipment: PersonEquipment = {
      personId: this.personId,
      equipmentId: equipmentId
    };

    this.service.AddEquipmentToPerson(newPersonEquipment).subscribe({
      next: (result: PersonEquipment) => {
        this.selectedEquipment.add(equipmentId);
        this.loadMyEquipment(); // Reload to get updated list
      },
      error: (error) => {
        console.error('Error adding equipment:', error);
      }
    });
  }

  removeEquipment(equipmentId: number): void {
    const personEquipment = this.myEquipment.find(pe => pe.equipmentId === equipmentId);
    if (!personEquipment?.id) return;

    this.service.RemoveEquipmentFromPerson(personEquipment.id).subscribe({
      next: () => {
        this.selectedEquipment.delete(equipmentId);
        this.loadMyEquipment(); // Reload to get updated list
      },
      error: (error) => {
        console.error('Error removing equipment:', error);
      }
    });
  }

  removeEquipmentFromMyList(personEquipmentId: number): void {
    this.service.RemoveEquipmentFromPerson(personEquipmentId).subscribe({
      next: () => {
        this.loadMyEquipment(); // Reload to get updated list
        this.loadAvailableEquipment(); // Reload to update selection state
      },
      error: (error) => {
        console.error('Error removing equipment:', error);
      }
    });
  }

  isEquipmentSelected(equipmentId: number | undefined): boolean {
    return equipmentId ? this.selectedEquipment.has(equipmentId) : false;
  }
}