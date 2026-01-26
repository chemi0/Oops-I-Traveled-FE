import { Component, Inject, OnInit } from '@angular/core';
import { MAT_DIALOG_DATA, MatDialog, MatDialogRef } from '@angular/material/dialog';
import { WeatherForecastDialogComponent } from '../weather-forecast-dialog/weather-forecast-dialog.component';
import { TourExecutionService } from '../tour-execution.service';
import { Keypoint } from '../../tour-authoring/model/keypoint.model';

export interface StartTourDialogData {
  tour: {
    id: number;
    title: string;
    description?: string | null;
    difficulty?: number | null;
  };
}

@Component({
  selector: 'app-start-tour-dialog',
  templateUrl: './start-tour-dialog.component.html',
  styleUrls: ['./start-tour-dialog.component.css']
})
export class StartTourDialogComponent implements OnInit {
  loadingCoords = true;
  coordsError?: string;

  startLatitude?: number;
  startLongitude?: number;

  constructor(
    private dialogRef: MatDialogRef<StartTourDialogComponent>,
    private dialog: MatDialog,
    private tourExecService: TourExecutionService,
    @Inject(MAT_DIALOG_DATA) public data: StartTourDialogData
  ) {}

  ngOnInit(): void {
    this.loadStartCoordinates();
  }

  private loadStartCoordinates(): void {
    this.loadingCoords = true;
    this.coordsError = undefined;

    this.tourExecService.getKeyPoints(this.data.tour.id).subscribe({
      next: (kps: Keypoint[]) => {
        const first = [...(kps || [])]
          .sort((a, b) => (a.sequenceNumber ?? 0) - (b.sequenceNumber ?? 0))[0];

        if (!first) {
          this.coordsError = 'No keypoints found for this tour.';
        } else {
          this.startLatitude = first.latitude;
          this.startLongitude = first.longitude;
        }

        this.loadingCoords = false;
      },
      error: () => {
        this.coordsError = 'Failed to load start coordinates.';
        this.loadingCoords = false;
      }
    });
  }

  hasCoordinates(): boolean {
    return this.startLatitude !== undefined && this.startLongitude !== undefined;
  }

  cancel(): void {
    this.dialogRef.close('cancel');
  }

  start(): void {
    this.dialogRef.close('start');
  }

  openWeather(): void {
    if (!this.hasCoordinates()) return;

    this.dialog.open(WeatherForecastDialogComponent, {
      width: '520px',
      data: {
        tourTitle: this.data.tour.title,
        lat: this.startLatitude!,
        lon: this.startLongitude!,
        hours: 6
      }
    });
  }
}