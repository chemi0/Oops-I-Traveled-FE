import { Component, Input } from '@angular/core';
import { MapMarker } from '../../tour-authoring/model/map-marker.model';

@Component({
  selector: 'xp-map-marker-menu',
  templateUrl: './map-marker-menu.component.html',
  styleUrls: ['./map-marker-menu.component.css']
})
export class MapMarkerMenuComponent {
  @Input() markerCollection: MapMarker[] | undefined;
  @Input() activeMarker: MapMarker | undefined;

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

  get pagedMarkerRows(): MapMarker[][] {
    if (!this.pagedMarkers) return [];
    
    const rows: MapMarker[][] = [];
    for (let i = 0; i < this.pagedMarkers.length; i += 3) {
      rows.push(this.pagedMarkers.slice(i, i + 3));
    }
    return rows;
  }

  nextPage() {
    if (this.page < this.totalPages - 1) this.page++;
  }

  prevPage() {
    if (this.page > 0) this.page--;
  }

}
