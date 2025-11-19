import { Component, EventEmitter, Input, OnChanges, Output } from '@angular/core';
import { FormControl, FormGroup, Validators } from '@angular/forms';
import { Facility } from '../model/facility.model';
import { AdministrationService } from '../administration.service';

@Component({
  selector: 'xp-facility-form',
  templateUrl: './facility-form.component.html',
  styleUrls: ['./facility-form.component.css']
})
export class FacilityFormComponent implements OnChanges {

  @Output() facilityUpdated = new EventEmitter<null>();
  @Input() facility: Facility;
  @Input() shouldEdit: boolean = false;

  categories = [
    { value: 0, label: 'WC' },
    { value: 1, label: 'Restaurant' },
    { value: 2, label: 'Parking' },
    { value: 3, label: 'Other' }
  ];

  constructor(private service: AdministrationService) {
  }

  ngOnChanges(): void {
    this.facilityForm.reset();
    if(this.shouldEdit) {
      this.facilityForm.patchValue(this.facility);
    }
  }

  facilityForm = new FormGroup({
    name: new FormControl('', [Validators.required]),
    latitude: new FormControl(0, [Validators.required]),
    longitude: new FormControl(0, [Validators.required]),
    category: new FormControl(3, [Validators.required]),
  });

  addFacility(): void {
    const facility: Facility = {
      name: this.facilityForm.value.name || "",
      latitude: this.facilityForm.value.latitude || 0,
      longitude: this.facilityForm.value.longitude || 0,
      category: this.facilityForm.value.category || 3,
    };
    this.service.addFacility(facility).subscribe({
      next: () => { this.facilityUpdated.emit() }
    });
  }

  updateFacility(): void {
    const facility: Facility = {
      name: this.facilityForm.value.name || "",
      latitude: this.facilityForm.value.latitude || 0,
      longitude: this.facilityForm.value.longitude || 0,
      category: this.facilityForm.value.category || 3,
    };
    facility.id = this.facility.id;
    this.service.updateFacility(facility).subscribe({
      next: () => { this.facilityUpdated.emit();}
    });
  }
}