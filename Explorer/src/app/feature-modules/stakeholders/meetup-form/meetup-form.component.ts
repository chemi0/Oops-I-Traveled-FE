import { Component, EventEmitter, Inject, Input, OnChanges, OnInit, Output } from '@angular/core';
import { FormControl, FormGroup, Validators } from '@angular/forms';
import { MeetUp } from '../model/meetup.model';
import { StakeholdersService } from '../stakeholders.service';

@Component({
  selector: 'xp-meetup-form',
  templateUrl: './meetup-form.component.html',
  styleUrls: ['./meetup-form.component.css']
})
export class MeetupFormComponent implements OnChanges {
    @Output() meetUpUpdated = new EventEmitter<null>();
    @Input() meetUp: MeetUp;
    @Input() shouldEdit: boolean = false;
    @Input() role: string = '';

    constructor(private service: StakeholdersService) {}

    ngOnChanges(): void {
    this.meetupForm.reset();
    if(this.shouldEdit) {
      this.meetupForm.patchValue(this.meetUp);
    }
  }

    meetupForm = new FormGroup({
    name: new FormControl('', [Validators.required]),
    description: new FormControl('', [Validators.required]),
    date: new FormControl(new Date(), [Validators.required]),
    longitude: new FormControl(0, [Validators.required]),
    latitude: new FormControl(0, [Validators.required]),
  });

  addMeetUp(): void {
    const meetUp: MeetUp = {
      name: this.meetupForm.value.name || "",
      description: this.meetupForm.value.description || "",
      date: this.meetupForm.value.date || new Date(),
      longitude: this.meetupForm.value.longitude || 0,
      latitude: this.meetupForm.value.latitude || 0,
    };
    if (meetUp.name === "" || 
        meetUp.description === "" || 
        meetUp.date === undefined || 
        meetUp.longitude === undefined ||
        meetUp.latitude === undefined ||
        meetUp.longitude <= -180 ||
        meetUp.longitude >= 180 || 
        meetUp.latitude <= 0 || 
        meetUp.latitude >= 90) {
      return;
    }
    this.service.addMeetUp(this.role, meetUp).subscribe({
      next: () => { this.meetUpUpdated.emit() }
    });
  }

  updateMeetUp(): void {
    const meetUp: MeetUp = {
      name: this.meetupForm.value.name || "",
      description: this.meetupForm.value.description || "",
      date: this.meetupForm.value.date || new Date(),
      longitude: this.meetupForm.value.longitude || 0,
      latitude: this.meetupForm.value.latitude || 0,
    };
    meetUp.id = this.meetUp.id;
    if (this.meetUp.name === undefined ||
        this.meetUp.description === undefined ||
        this.meetUp.name === "" || 
        this.meetUp.description === "" || 
        this.meetUp.date === undefined || 
        this.meetUp.longitude === undefined ||
        this.meetUp.latitude === undefined ||
        this.meetUp.longitude <= -180 ||
        this.meetUp.longitude >= 180 || 
        this.meetUp.latitude <= 0 || 
        this.meetUp.latitude >= 90) {
      return;
    }
    this.service.updateMeetUp(this.role, meetUp).subscribe({
      next: () => { this.meetUpUpdated.emit();}
    });
  }
}
