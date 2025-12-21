// src/app/feature-modules/local-foods/local-foods.component.ts
import { Component, OnInit, OnDestroy } from '@angular/core';
import * as L from 'leaflet';
import { Restaurant } from '../../shared/model/restaurant.model';
import { RestaurantService } from '../../shared/restaurant.service';

@Component({
  selector: 'app-local-foods',
  templateUrl: './local-foods.component.html',
  styleUrls: ['./local-foods.component.css']
})
export class LocalFoodsComponent implements OnInit, OnDestroy {
  map!: L.Map;
  restaurants: Restaurant[] = [];

  isLoading = false;
  error: string | null = null;

  userLat?: number;
  userLng?: number;

  radiusKm = 5;
  maxResults = 10;

  private restaurantMarkers: L.Marker[] = [];
  
  private userMarker?: L.Marker;
  private userIcon: L.Icon = L.icon({
    iconUrl:
      'https://raw.githubusercontent.com/pointhi/leaflet-color-markers/master/img/marker-icon-2x-blue.png',
    shadowUrl:
      'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-shadow.png',
    iconSize: [25, 41],
    iconAnchor: [12, 41],
    popupAnchor: [1, -34],
    shadowSize: [41, 41],
  });

  private restaurantIcon: L.Icon = L.icon({
    iconUrl:
      'https://raw.githubusercontent.com/pointhi/leaflet-color-markers/master/img/marker-icon-2x-red.png',
    shadowUrl:
      'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-shadow.png',
    iconSize: [25, 41],
    iconAnchor: [12, 41],
    popupAnchor: [1, -34],
    shadowSize: [41, 41],
  });

  constructor(private restaurantService: RestaurantService) {}

  ngOnInit(): void {
    this.initMap();
    this.useMyLocation();  // probaj odmah da uzme lokaciju
  }

  ngOnDestroy(): void {
    if (this.map) {
      this.map.remove();
    }
  }

  private initMap(): void {
    this.map = L.map('local-foods-map', {
      center: [45.2671, 19.8335], // fallback: Novi Sad centar
      zoom: 13
    });

    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
      maxZoom: 19,
      attribution: '&copy; OpenStreetMap'
    }).addTo(this.map);
  }

  useMyLocation(): void {
    if (!navigator.geolocation) {
      this.error = 'Your browser does not support geolocation.';
      return;
    }

    navigator.geolocation.getCurrentPosition(
      (pos) => {
        this.userLat = pos.coords.latitude;
        this.userLng = pos.coords.longitude;

        this.error = null;

        // prvo skloni stari marker ako postoji
        if (this.userMarker) {
            this.map.removeLayer(this.userMarker);
        }

        this.userMarker = L.marker([this.userLat, this.userLng], {
            icon: this.userIcon,
        }).addTo(this.map).bindPopup('You are here 🙂').openPopup();

        this.map.setView([this.userLat, this.userLng], 14);
      },
      () => {
        this.error = 'We cannot read your location.';
      }
    );
  }

  findBestFood(): void {
    if (this.userLat == null || this.userLng == null) {
      this.error = 'User location is not set (click first on "Use my location").';
      return;
    }

    if (this.radiusKm <= 0) {
      this.error = 'Radius must be greater than 0.';
      return;
    }

    this.isLoading = true;
    this.error = null;

    this.restaurantService
      .getBestNearby(this.userLat, this.userLng, this.radiusKm, this.maxResults)
      .subscribe({
        next: (restaurants) => {
          this.restaurants = restaurants;
          this.isLoading = false;
          this.refreshRestaurantMarkers();
        },
        error: () => {
          this.isLoading = false;
          this.error = 'Error loading restaurants.';
        }
      });
  }

  private refreshRestaurantMarkers(): void {
    this.restaurantMarkers.forEach((m) => m.remove());
    this.restaurantMarkers = [];

    this.restaurants.forEach((r) => {
      const marker = L.marker([r.latitude, r.longitude], { title: r.name, icon: this.restaurantIcon });

      marker.bindPopup(
        `<b>${r.name}</b><br/>
         ${r.city} · ${r.cuisineType}<br/>
         Rating: ${r.averageRating.toFixed(1)} (${r.reviewCount})<br/>
         ${r.distanceKm.toFixed(1)} km from you<br/>
         <i>${r.recommendedDishes}</i>`
      );

      marker.addTo(this.map);
      this.restaurantMarkers.push(marker);
    });
  }
}
