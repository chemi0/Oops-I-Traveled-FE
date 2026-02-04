import { Component, EventEmitter, Input, Output } from '@angular/core';
import { MapMarker } from '../../tour-authoring/model/map-marker.model';
import { StakeholdersService } from '../stakeholders.service';

@Component({
  selector: 'xp-map-marker-menu',
  templateUrl: './map-marker-menu.component.html',
  styleUrls: ['./map-marker-menu.component.css']
})
export class MapMarkerMenuComponent {
  columns = 3;
  @Input() markerCollection: MapMarker[] | undefined;
  @Input() activeMarker: MapMarker | undefined;
  @Output() activeMarkerChanged = new EventEmitter<MapMarker>();

  constructor(
    private stakeholdersService: StakeholdersService
  ) {}

  activateMarker(marker: MapMarker): void{
    if (!marker?.id) return;

    this.stakeholdersService.activateMarker(marker.id).subscribe({
      next: (updatedMarker) => {
        this.activeMarker = marker;
        this.activeMarkerChanged.emit(this.activeMarker);
      },
      error: (err) => {
        console.error('Failed to activate marker', err);
        alert('Could not activate this marker. Please try again.');
      }
    });
  }

  // Pagination
  page = 0;
  pageSize = 6; // 3 cols * 2 rows
  get totalPages(): number {
    return Math.ceil((this.markerCollection?.length ?? 0) / this.pageSize);
  }

  get pagedMarkers(): MapMarker[] | undefined {
    const start = this.page * this.pageSize;
    return this.markerCollection?.slice(start, start + this.pageSize);
  }

  get pagedMarkerRows(): (MapMarker | null)[][] {
    if (!this.pagedMarkers) return [];
    
    const rows: (MapMarker | null)[][] = [];
    for (let i = 0; i < this.pagedMarkers.length; i += 3) {
      rows.push(this.pagedMarkers.slice(i, i + 3));
    }

    return rows.map(row => {
      const padded: (MapMarker | null)[] = [...row];
      while (padded.length < this.columns) {
        padded.push(null);
      }
      return padded;
    });

    return rows;
  }

  nextPage() {
    if (this.page < this.totalPages - 1) this.page++;
  }

  prevPage() {
    if (this.page > 0) this.page--;
  }

}
