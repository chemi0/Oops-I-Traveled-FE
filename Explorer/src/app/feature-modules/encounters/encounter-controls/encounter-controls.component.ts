import { Component, OnInit } from '@angular/core';
import * as L from 'leaflet';
import { Encounter } from '../model/encounter';
import { EncountersService } from '../encounters.service';
import { EncountersModule } from '../encounters.module';

@Component({
  selector: 'xp-encounter-controls',
  templateUrl: './encounter-controls.component.html',
  styleUrls: ['./encounter-controls.component.css']
})
export class EncounterControlsComponent implements OnInit {
  encounters: Encounter[] = [];
  encounterTitles: string[] = [];
  encounterWaypoints: L.LatLng[] = [];
  shouldEdit = false;
  showForm = false;
  selectedEncounter: Encounter | null = null;

  constructor(private encountersService: EncountersService) {}

  ngOnInit(): void {
    this.loadEncounters();
  }

  loadEncounters(): void {
    this.encountersService.getAll().subscribe({
      next: (data: Encounter[]) => {
        this.encounters = data;
        if (this.showForm) {
          this.showForm = false;
          this.selectedEncounter = null;
        }
        this.encounterTitles = this.encounters.map(e => e.title);
        this.encounterWaypoints = this.encounters.map(e => L.latLng(e.latitude, e.longitude));
      },
      error: err => console.error('Error fetching encounters:', err)
    });
  }

  addEncounter(): void {
    this.selectedEncounter = null;
    this.shouldEdit = false;
    this.showForm = true;
  }

  editEncounter(encounter: Encounter): void {
    this.shouldEdit = true;
    this.selectedEncounter = encounter;
    this.showForm = true;
  }

  deleteEncounter(id: number): void {
    this.encountersService.delete(id).subscribe({
      next: () => this.loadEncounters(),
      error: err => console.error('Error deleting encounter:', err)
    });
  }

  publishEncounter(id: number): void {
    if (this.encounters.find(e => e.id === id)?.status !== 'Draft') {
      console.warn('Can only publish encounters in Draft status.');
      return;
    }

    if (!this.encounters.find(e => e.id === id)?.approved) {
      console.warn('Can only publish encounters that are approved.');
      return;
    }

    this.encountersService.publish(id).subscribe({
      next: () => this.loadEncounters(),
      error: err => console.error('Error publishing encounter:', err)
    });
  }

  archiveEncounter(id: number): void {
    if (this.encounters.find(e => e.id === id)?.status !== 'Published') {
      console.warn('Can only archive encounters in Published status.');
      return;
    }

    if (!this.encounters.find(e => e.id === id)?.approved) {
      console.warn('Can only archive encounters that are approved.');
      return;
    }

    this.encountersService.archive(id).subscribe({
      next: () => this.loadEncounters(),
      error: err => console.error('Error archiving encounter:', err)
    });
  }

  approveEncounter(id: number): void {
    if (this.encounters.find(e => e.id === id)?.approved) {
      console.warn("Can only approve encounters that aren't already approved!")
      return;
    }

    this.encountersService.approve(id).subscribe({
      next: () => this.loadEncounters(),
      error: err => console.error('Error approving encounter:', err)
    });
  }

}
