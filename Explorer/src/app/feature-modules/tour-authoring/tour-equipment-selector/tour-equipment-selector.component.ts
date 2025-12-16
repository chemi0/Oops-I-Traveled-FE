import { Component, Input, OnInit, OnChanges, SimpleChanges } from '@angular/core';
import { Equipment } from '../model/equipment.model';


@Component({
  selector: 'app-tour-equipment-selector',
  templateUrl: './tour-equipment-selector.component.html',
  styleUrls: ['./tour-equipment-selector.component.css']
})
export class TourEquipmentSelectorComponent implements OnInit, OnChanges {

  @Input() canEdit = true;

  /** All equipment in system */
  @Input() availableEquipment: Equipment[] = [];

  /** Equipment already assigned to tour */
  @Input() selectedEquipment: Equipment[] = [];

    /** Local copies for UI manipulation */
  displayAvailable: Equipment[] = [];
  displaySelected: Equipment[] = [];

  /** Deferred changes */
  added = new Set<number>();
  removed = new Set<number>();

  searchAvailable: string = '';
  searchSelected: string = '';


  ngOnInit(): void {
    this.refreshLists();
  }

  ngOnChanges(changes: SimpleChanges): void {
    if (changes['availableEquipment'] || changes['selectedEquipment']) {
      this.refreshLists();
    }
  }

  private refreshLists(): void {
    const selectedIds = new Set(this.selectedEquipment.map(e => e.id));
    const availableIds = new Set(this.availableEquipment.map(e => e.id));

    // Start with "real" selected/available
    let selected = [...this.selectedEquipment];
    let available = this.availableEquipment.filter(e => !selectedIds.has(e.id));

    // Apply staged adds: move from available -> selected
    this.added.forEach(id => {
      const item = this.availableEquipment.find(e => e.id === id);
      if (item) {
        selected.push(item);
        available = available.filter(e => e.id !== id);
      }
    });

    // Apply staged removes: move from selected -> available
    this.removed.forEach(id => {
      const item = this.selectedEquipment.find(e => e.id === id);
      if (item) {
        available.push(item);
        selected = selected.filter(e => e.id !== id);
      }
    });

  // Optional: sort alphabetically or keep consistent order
  this.displaySelected = selected;
  this.displayAvailable = available;
}


  stageAdd(equipment: Equipment) {
    if (this.removed.has(equipment.id)) {
      this.removed.delete(equipment.id);
    } else {
      this.added.add(equipment.id);
    }
    this.refreshLists();
  }

  stageRemove(equipment: Equipment) {
    if (this.added.has(equipment.id)) {
      this.added.delete(equipment.id);
    } else {
      this.removed.add(equipment.id);
    }
    this.refreshLists();
  }


  isStaged(id: number): boolean {
    return this.added.has(id) || this.removed.has(id);
  }


  /** Exposed to parent */
  get addedEquipmentIds(): number[] {
    return Array.from(this.added);
  }

  get removedEquipmentIds(): number[] {
    return Array.from(this.removed);
  }
}