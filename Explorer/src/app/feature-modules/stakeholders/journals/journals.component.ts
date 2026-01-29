// src/app/feature-modules/stakeholders/journals/journals.component.ts
import { Component, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { StakeholdersService } from '../stakeholders.service';
import { Journal } from '../model/journal.model';
import { AfterViewInit } from '@angular/core';
import { MatDialog } from '@angular/material/dialog';
import * as L from 'leaflet';
import { CreateJournalConfirmDialog } from './dialogs/create-journal-confirm.dialog';
import { VisitedPlacePreviewDialog } from './dialogs/visited-place-preview.dialog';


@Component({
  selector: 'app-journal',
  templateUrl: './journals.component.html',
  styleUrls: ['./journals.component.css'],
})
export class JournalComponent implements OnInit, AfterViewInit {
  journals: Journal[] = [];
  isLoading = true;
  errorMessage = '';

  private map!: L.Map;
  private markersLayer!: L.LayerGroup;

  private groupedByLocation = new Map<string, Journal[]>();

  private journalIcon: L.Icon = L.icon({
    iconUrl: 'https://raw.githubusercontent.com/pointhi/leaflet-color-markers/master/img/marker-icon-2x-violet.png',
    shadowUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-shadow.png',
    iconSize: [25, 41],
    iconAnchor: [12, 41],
    popupAnchor: [1, -34],
    shadowSize: [41, 41],
  });

  constructor(
    private stakeholdersService: StakeholdersService,
    private router: Router,
    private dialog: MatDialog
  ) {}

  ngOnInit(): void {
    this.loadJournals();
  }

  loadJournals(): void {
    this.isLoading = true;
    this.errorMessage = '';

    this.stakeholdersService.getMyJournals().subscribe({
      next: (result) => {
        this.journals = (result as any).results || (result as any);
        this.isLoading = false;

        this.groupedByLocation = this.groupJournals(this.journals);
        this.renderPins();
        this.fitMapToPins();

        console.log('Journals loaded:', this.journals);
      },
      error: (error) => {
        console.error('Error loading journals:', error);
        this.errorMessage = 'There was an error loading journals.';
        this.isLoading = false;

        // Ako je prazan odgovor, postavi prazan niz
        this.journals = [];
      },
    });
  }

  addJournal(): void {
    this.router.navigate(['/journals/new']);
  }

  editJournal(journal: Journal): void {
    this.router.navigate(['/journals/edit', journal.id], {
      queryParams: {
        title: journal.title,
        content: journal.content,
      },
    });
  }

  
  openJournal(journal: Journal): void {
    this.router.navigate(['/journals', journal.id], {
      state: { journal }
    });
  }

  deleteJournal(id: number): void {
    if (confirm('Are you sure you want to delete this journal?')) {
      this.stakeholdersService.deleteJournal(id).subscribe({
        next: () => {
          console.log('Journal deleted successfully.');
          // Osveži listu nakon brisanja
          this.loadJournals();
        },
        error: (error) => {
          console.error('Error deleting journal:', error);
          alert('An error occurred while deleting the journal.');
        },
      });
    }
  }

  isDraft(j: Journal): boolean {
    // podrži i string i broj (zbog raznih mapiranja)
    return j.status === 'Draft' || j.status === 'DRAFT' || j.status === 0;
  }

publishJournal(id: number): void {
  const ok = confirm(
    'NOTE:\nPublishing will make this journal PUBLIC and create a BLOG POST.\n\nDo you want to continue?'
  );
  if (!ok) return;

  this.stakeholdersService.publishJournal(id).subscribe({
    next: () => {
      alert('Journal published successfully.');
      this.loadJournals();
    },
    error: (err) => {
      console.error('Publish error:', err);
      alert('Publish failed.');
    },
  });
}


  getStatusText(status: any): string {
    // ako dodje broj
    if (status === 0) return 'Draft';
    if (status === 1) return 'Finished';
    if (status === 2) return 'Published';

    // ako dodje string
    const s = status?.toString().toLowerCase();
    if (s === 'draft') return 'Draft';
    if (s === 'finished') return 'Finished';
    if (s === 'published') return 'Published';

    return 'Draft';
  }


  trackByJournalId(index: number, journal: Journal): number {
    return journal.id;
  }


  ngAfterViewInit(): void {
    this.initMap();
  }

  private initMap(): void {
    // Novi Sad default
    this.map = L.map('visitedMap').setView([45.2671, 19.8335], 6);

    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
      attribution: '&copy; OpenStreetMap contributors'
    }).addTo(this.map);

    this.markersLayer = L.layerGroup().addTo(this.map);

    this.map.on('click', (e: L.LeafletMouseEvent) => this.onMapClick(e));
  }

  private groupJournals(list: Journal[]): Map<string, Journal[]> {
    const map = new Map<string, Journal[]>();
    const withLoc = (list ?? []).filter(j => this.hasLocation(j));

    for (const j of withLoc) {
      const lat = Number((j as any).latitude);
      const lng = Number((j as any).longitude);
      const key = this.locationKey(lat, lng);

      if (!map.has(key)) map.set(key, []);
      map.get(key)!.push(j);
    }
    return map;
  }

  private hasLocation(j: any): boolean {
    const lat = Number(j?.latitude);
    const lng = Number(j?.longitude);
    return Number.isFinite(lat) && Number.isFinite(lng) && !(lat === 0 && lng === 0);
  }


  private locationKey(lat: number, lng: number): string {
    // 4 decimale ~ 11m, “bliske” lokacije grupiše zajedno
    const r = (x: number) => Number(x.toFixed(4));
    return `${r(lat)}|${r(lng)}`;
  }

  private renderPins(): void {
    if (!this.markersLayer) return;
    this.markersLayer.clearLayers();

    for (const [key, group] of this.groupedByLocation.entries()) {
      const [latStr, lngStr] = key.split('|');
      const lat = Number(latStr);
      const lng = Number(lngStr);

      const marker = L.marker([lat, lng], { icon: this.journalIcon });
      marker.on('click', () => this.openPinPreview(group));
      marker.addTo(this.markersLayer);
    }
  }

  private openPinPreview(journalsAtLocation: Journal[]): void {
    this.dialog.open(VisitedPlacePreviewDialog, {
      width: '520px',
      data: { journals: journalsAtLocation }
    });
  }

  private fitMapToPins(): void {
    const points: [number, number][] = [];
    for (const group of this.groupedByLocation.values()) {
      const j: any = group[0];
      points.push([Number(j.latitude), Number(j.longitude)]);
    }
    if (points.length === 0) return;

    const bounds = L.latLngBounds(points.map(p => L.latLng(p[0], p[1])));
    this.map.fitBounds(bounds, { padding: [30, 30] });
  }

  private onMapClick(e: L.LeafletMouseEvent): void {
    const lat = e.latlng.lat;
    const lng = e.latlng.lng;

    // ako je klik blizu postojećeg pina, tretiraj kao pin klik
    const near = this.findNearbyGroup(lat, lng);
    if (near) {
      this.openPinPreview(near);
      return;
    }

    const ref = this.dialog.open(CreateJournalConfirmDialog, {
      width: '420px',
      data: { lat, lng }
    });

    ref.afterClosed().subscribe((ok: boolean) => {
      if (!ok) return;

      this.router.navigate(['/journals/new'], {
        queryParams: { lat, lng }
      });
    });
  }

  private findNearbyGroup(lat: number, lng: number): Journal[] | null {
    const thresholdMeters = 50;

    for (const group of this.groupedByLocation.values()) {
      const j: any = group[0];
      const d = this.distanceMeters(lat, lng, j.latitude, j.longitude);
      if (d <= thresholdMeters) return group;
    }
    return null;
  }

  private distanceMeters(lat1: number, lon1: number, lat2: number, lon2: number): number {
    const R = 6371000;
    const toRad = (x: number) => x * Math.PI / 180;
    const dLat = toRad(lat2 - lat1);
    const dLon = toRad(lon2 - lon1);
    const a =
      Math.sin(dLat/2) * Math.sin(dLat/2) +
      Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) *
      Math.sin(dLon/2) * Math.sin(dLon/2);
    return 2 * R * Math.atan2(Math.sqrt(a), Math.sqrt(1-a));
  }


}
