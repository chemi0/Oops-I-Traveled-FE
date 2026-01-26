import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';

export interface WeatherHourDto {
  time: string;               // backend vraca DateTime -> JSON string
  temperatureC?: number;
  precipitationMm?: number;
  windSpeedKmh?: number;
  weatherCode?: number;
}

export interface WeatherForecastResponseDto {
  latitude: number;
  longitude: number;
  timezone?: string;
  hours: WeatherHourDto[];
}

@Injectable({ providedIn: 'root' })
export class WeatherService {
  // prilagodi base URL ako imaš environment.apiHost
  private baseUrl = 'https://localhost:44333';

  constructor(private http: HttpClient) {}

  getNextHours(lat: number, lon: number, hours: number = 6): Observable<WeatherForecastResponseDto> {
    return this.http.get<WeatherForecastResponseDto>(
      `${this.baseUrl}/api/tours/weather?lat=${lat}&lon=${lon}&hours=${hours}`
    );
  }
}
