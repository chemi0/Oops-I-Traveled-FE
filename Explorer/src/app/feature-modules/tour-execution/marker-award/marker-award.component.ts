import { Component, Input, OnChanges, OnInit } from '@angular/core';
import { MapMarker } from '../../tour-authoring/model/map-marker.model';
import { environment } from 'src/env/environment';

@Component({
  selector: 'xp-marker-award',
  templateUrl: './marker-award.component.html',
  styleUrls: ['./marker-award.component.css']
})
export class MarkerAwardComponent{
  @Input() awardedMarker: MapMarker;
  // Using a starburst icon from a public CDN or emoji as fallback
  starburstUrl: string = "https://localhost:44333/images/starburst.png";

  isCollecting = false;

  collectMarker(): void {
    this.isCollecting = true;
    setTimeout(() => {
    }, 1400);
  }
}
