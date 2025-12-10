import { Component, OnInit, Input } from '@angular/core';
import { Tour } from '../model/tour.model';

@Component({
  selector: 'xp-tour-keypoints-form',
  templateUrl: './tour-keypoints-form.component.html',
  styleUrls: ['./tour-keypoints-form.component.css']
})
export class TourKeypointsFormComponent implements OnInit {
  @Input() tour: Tour;

  ngOnInit(): void{
    
  }
}
