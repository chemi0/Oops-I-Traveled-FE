import { Component, OnInit } from '@angular/core';
import { TourExecutionService } from '../tour-execution.service';
import { PersonEquipment, Equipment } from '../model/personEquipment.model';
import { PagedResults } from 'src/app/shared/model/paged-results.model';
import { AuthService } from 'src/app/infrastructure/auth/auth.service';

@Component({
  selector: 'xp-person-equipment',
  templateUrl: './personEquipment.component.html',
  styleUrls: ['./personEquipment.component.css']
})
export class PersonEquipmentComponent implements OnInit {

  availableEquipment: Equipment[] = [];
  myEquipment: PersonEquipment[] = [];
  selectedEquipment: Set<number> = new Set();
  personId: number = 0;
  
  constructor(
    private service: TourExecutionService,
    private authService: AuthService
  ) { }

  ngOnInit(): void {
    // Subscribe to user changes to get the authenticated user's person ID
    this.authService.user$.subscribe(user => {
      console.log('PersonEquipment - User data received:', user);
      if (user && user.personId && user.personId > 0) {
        console.log('PersonEquipment - Loading equipment for person ID:', user.personId);
        this.personId = user.personId;
        this.loadAvailableEquipment();
        this.loadMyEquipment();
      } else {
        console.error('User not authenticated or personId not found');
      }
    });
  }

  loadAvailableEquipment(): void {
    this.service.getAvailableEquipment().subscribe({
      next: (result: PagedResults<Equipment>) => {
        // Store all equipment temporarily
        const allEquipment = result.results;
        console.log('All equipment loaded:', allEquipment);
        
        // Filter to show only equipment NOT owned by the user
        this.filterAvailableEquipment(allEquipment);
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
        console.log('My equipment loaded:', this.myEquipment);
        console.log('My equipment detailed:', JSON.stringify(this.myEquipment, null, 2));
        this.initializeSelectedEquipment();
        
        // Reload available equipment to update the filtered list
        this.service.getAvailableEquipment().subscribe({
          next: (equipResult: PagedResults<Equipment>) => {
            this.filterAvailableEquipment(equipResult.results);
          }
        });
      },
      error: (error) => {
        console.error('Error loading my equipment:', error);
      }
    });
  }

  filterAvailableEquipment(allEquipment: Equipment[]): void {
    // Get IDs of equipment the user already owns
    const ownedEquipmentIds = new Set(this.myEquipment.map(pe => pe.equipmentId));
    
    // Filter to show only equipment not owned by the user
    this.availableEquipment = allEquipment.filter(equipment => 
      equipment.id !== undefined && !ownedEquipmentIds.has(equipment.id)
    );
    
    console.log('Filtered available equipment:', this.availableEquipment);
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
    console.log('Attempting to remove equipment with equipmentId:', equipmentId);
    console.log('My equipment list:', this.myEquipment);
    
    const personEquipment = this.myEquipment.find(pe => pe.equipmentId === equipmentId);
    console.log('Found personEquipment:', personEquipment);
    
    if (!personEquipment?.id) {
      console.error('PersonEquipment ID not found!');
      return;
    }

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

  removeEquipmentFromMyList(equipmentId: number): void {
    console.log('Removing equipment with equipmentId:', equipmentId);
    
    this.service.RemoveEquipmentFromPerson(equipmentId).subscribe({
      next: () => {
        // Reload my equipment list (this will also reload and filter available equipment)
        this.loadMyEquipment();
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