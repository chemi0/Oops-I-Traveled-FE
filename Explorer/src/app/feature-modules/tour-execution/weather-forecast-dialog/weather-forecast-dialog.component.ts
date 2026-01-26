import { Component, Inject, OnInit } from '@angular/core';
import { MAT_DIALOG_DATA } from '@angular/material/dialog';
import { WeatherService, WeatherForecastResponseDto } from '../weather.service';

@Component({
  selector: 'app-weather-forecast-dialog',
  templateUrl: './weather-forecast-dialog.component.html',
  styleUrls: ['./weather-forecast-dialog.component.css']
})
export class WeatherForecastDialogComponent implements OnInit {
  loading = true;
  error?: string;
  dataResp?: WeatherForecastResponseDto;

  constructor(
    private weather: WeatherService,
    @Inject(MAT_DIALOG_DATA) public data: { tourTitle: string; lat?: number; lon?: number; hours: number }
  ) {}

  ngOnInit(): void {
    if (this.data.lat == null || this.data.lon == null) {
      this.loading = false;
      this.error = 'Missing coordinates for forecast. (Add startLatitude/startLongitude to tour list or fetch keypoint before showing forecast.)';
      return;
    }

    this.weather.getNextHours(this.data.lat, this.data.lon, this.data.hours).subscribe({
      next: (r) => { this.dataResp = r; this.loading = false; },
      error: (e) => { this.error = e?.error?.message ?? 'Failed to load forecast.'; this.loading = false; }
    });
  }

  fmtTime(iso: string): string {
    // prikaz lepši: 2026-01-26T01:00 -> 01:00
    try {
      const d = new Date(iso);
      return d.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    } catch {
      return iso;
    }
  }
}
