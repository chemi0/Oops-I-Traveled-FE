import { Component, Input, OnChanges, OnInit } from '@angular/core';
import { MapMarker } from '../../tour-authoring/model/map-marker.model';

@Component({
  selector: 'xp-marker-award',
  templateUrl: './marker-award.component.html',
  styleUrls: ['./marker-award.component.css']
})
export class MarkerAwardComponent{
  @Input() awardedMarker: MapMarker;
  starburstUrl: string = "https://localhost:44333/images/starburst.png";


  isCollecting = false;

  collectMarker(): void {
    this.isCollecting = true;
    setTimeout(() => {
    }, 1400);
  }
}
