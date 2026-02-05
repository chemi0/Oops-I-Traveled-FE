import { Component, OnInit, AfterViewInit } from '@angular/core';
import { TourService } from '../tour-authoring.service';
import { Facility } from '../../administration/model/facility.model';
import { PagedResults } from 'src/app/shared/model/paged-results.model';
import * as L from 'leaflet';
import { MatSnackBar } from '@angular/material/snack-bar';

@Component({
  selector: 'xp-local-places',
  templateUrl: './local-places.component.html',
  styleUrls: ['./local-places.component.css']
})
export class LocalPlacesComponent implements OnInit, AfterViewInit {

  facilities: Facility[] = [];
  allFacilities: Facility[] = [];
  allMyFacilities: Facility[] = [];
  selectedFacility: Facility | undefined;
  shouldRenderFacilityForm: boolean = false;
  shouldEdit: boolean = false;
  currentPage: number = 0;
  itemsPerPage: number = 5;
  private map: L.Map;
  private markers: L.Marker[] = [];
  
  constructor(
    private service: TourService,
    private snackBar: MatSnackBar
  ) { }

  ngOnInit(): void {
    this.getFacilities();
    this.getAllFacilities();
  }

  ngAfterViewInit(): void {
    this.initMap();
  }

  private initMap(): void {
    this.map = L.map('localPlacesMap').setView([45.2396, 19.8227], 13);

    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
      maxZoom: 19,
      attribution: '© OpenStreetMap contributors'
    }).addTo(this.map);

    setTimeout(() => {
      this.map.invalidateSize();
    }, 100);
  }

  private updateMapMarkers(): void {
    if (!this.map) return;

    this.markers.forEach(marker => this.map.removeLayer(marker));
    this.markers = [];

    // Show all facilities, color-coded by type
    this.allFacilities.forEach(facility => {
      let iconColor = 'blue'; // Default for non-local facilities
      
      if (facility.isLocalPlace) {
        // Green for author's own local places
        iconColor = this.isMyFacility(facility) ? 'green' : 'blue';
      }
      
      const marker = L.marker([facility.latitude, facility.longitude], {
        icon: L.icon({
          iconUrl: `https://raw.githubusercontent.com/pointhi/leaflet-color-markers/master/img/marker-icon-2x-${iconColor}.png`,
          shadowUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/0.7.7/images/marker-shadow.png',
          iconSize: [25, 41],
          iconAnchor: [12, 41],
          popupAnchor: [1, -34],
          shadowSize: [41, 41]
        })
      })
      .addTo(this.map)
      .bindPopup(`<strong>${facility.name}</strong><br>${this.getCategoryName(facility.category)}`);
      
      // Add click handler to select the facility
      marker.on('click', () => {
        this.selectFacility(facility);
      });

      this.markers.push(marker);
    });
  }

  getFacilities(): void {
    this.service.getMyLocalPlaces(0).subscribe({
      next: (data: PagedResults<Facility>) => {
        // Check if backend pagination is working - if page 0 has more items than pageSize, use frontend pagination
        // Get all pages and combine them
        this.allMyFacilities = data.results;
        
        // If we got more than itemsPerPage on first page, the backend might not be paginating correctly
        // Fetch all with a large page size to get everything
        if (data.results.length > this.itemsPerPage) {
          // Reset and use the data we have
          this.allMyFacilities = data.results;
        }
        
        // Sort alphabetically
        this.allMyFacilities.sort((a, b) => a.name.localeCompare(b.name));
        
        // Reset to first page and paginate
        this.currentPage = 0;
        this.paginateFacilities();
        this.updateMapMarkers();
      },
      error: (err) => {
        console.error('Error loading local places:', err);
        this.showError('Failed to load local places');
      }
    });
  }

  private paginateFacilities(): void {
    const startIndex = this.currentPage * this.itemsPerPage;
    const endIndex = startIndex + this.itemsPerPage;
    this.facilities = this.allMyFacilities.slice(startIndex, endIndex);
  }

  hasNextPage(): boolean {
    return (this.currentPage + 1) * this.itemsPerPage < this.allMyFacilities.length;
  }

  getAllFacilities(): void {
    this.service.getAllLocalPlaces().subscribe({
      next: (data: Facility[]) => {
        this.allFacilities = data;
        this.updateMapMarkers();
      },
      error: (err) => {
        console.error('Error loading all facilities:', err);
      }
    });
  }

  selectFacility(facility: Facility): void {
    this.selectedFacility = facility;
  }

  selectAndEdit(facility: Facility): void {
    this.selectedFacility = facility;
    this.editFacility();
  }

  selectAndDelete(facility: Facility): void {
    this.selectedFacility = facility;
    this.deleteFacility();
  }

  isMyFacility(facility: Facility): boolean {
    return this.facilities.some(f => f.id === facility.id);
  }

  getCategoryName(category: number): string {
    const categories = ['WC', 'Restaurant', 'Parking', 'Store', 'Other'];
    return categories[category] || 'Unknown';
  }

  createNewFacility(): void {
    this.shouldEdit = false;
    this.selectedFacility = {
      name: '',
      latitude: 45.2396,
      longitude: 19.8227,
      category: 1, // Default to Restaurant
      isLocalPlace: true
    };
    this.shouldRenderFacilityForm = true;
  }

  editFacility(): void {
    if (!this.selectedFacility) return;
    
    // Check if it's a local place
    if (!this.selectedFacility.isLocalPlace) {
      this.showError('You can only edit local places you created');
      return;
    }
    
    // Check if it belongs to the author
    if (!this.isMyFacility(this.selectedFacility)) {
      this.showError('You can only edit local places you created');
      return;
    }
    
    this.shouldEdit = true;
    this.shouldRenderFacilityForm = true;
  }

  deleteFacility(): void {
    if (!this.selectedFacility || !this.selectedFacility.id) return;

    // Check if it's a local place
    if (!this.selectedFacility.isLocalPlace) {
      this.showError('You can only delete local places you created');
      return;
    }

    // Check if it belongs to the author
    if (!this.isMyFacility(this.selectedFacility)) {
      this.showError('You can only delete local places you created');
      return;
    }

    if (confirm('Are you sure you want to delete this local place?')) {
      this.service.deleteLocalPlace(this.selectedFacility.id).subscribe({
        next: () => {
          this.showSuccess('Local place deleted successfully');
          this.selectedFacility = undefined;
          this.shouldRenderFacilityForm = false;
          this.getFacilities();
          this.getAllFacilities();
        },
        error: (err) => {
          console.error('Error deleting facility:', err);
          this.showError('Failed to delete local place');
        }
      });
    }
  }

  onFacilityCreated(facility: Facility): void {
    this.showSuccess('Local place created successfully');
    this.selectedFacility = undefined;
    this.shouldRenderFacilityForm = false;
    this.getFacilities();
    this.getAllFacilities();
  }

  onFacilityUpdated(facility: Facility | null): void {
    this.showSuccess('Local place updated successfully');
    this.selectedFacility = undefined;
    this.shouldRenderFacilityForm = false;
    this.getFacilities();
    this.getAllFacilities();
  }

  onFormClosed(): void {
    this.shouldRenderFacilityForm = false;
    this.selectedFacility = undefined;
  }

  nextPage(): void {
    if (this.hasNextPage()) {
      this.currentPage++;
      this.paginateFacilities();
    }
  }

  prevPage(): void {
    if (this.currentPage > 0) {
      this.currentPage--;
      this.paginateFacilities();
    }
  }

  private showSuccess(message: string): void {
    this.snackBar.open(message, 'Close', { duration: 3000 });
  }

  private showError(message: string): void {
    this.snackBar.open(message, 'Close', { duration: 3000, panelClass: 'error-snackbar' });
  }
}
