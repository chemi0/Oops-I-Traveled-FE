import { Component, OnInit } from '@angular/core';
import { FormBuilder, FormGroup } from '@angular/forms';
import { StakeholdersService } from '../../stakeholders.service';
import { TourPreference } from '../model/tour-preference.model';

@Component({
  selector: 'xp-tour-preference',
  templateUrl: './tour-preference.component.html',
})
export class TourPreferenceComponent implements OnInit {

  prefForm!: FormGroup;
  loading = true;

  constructor(
    private fb: FormBuilder,
    private service: StakeholdersService
  ) { }

  ngOnInit(): void {
    this.prefForm = this.fb.group({
      id: [],
      userId: [],
      difficulty: [],
      walkRating: [],
      bicycleRating: [],
      carRating: [],
      boatRating: [],
      preferedTags: []
    });

    this.getPreferences();
    this.loading = false; 
  }

  getPreferences(): void{
    this.service.getPreferences().subscribe({
      next: (result: TourPreference) => {
        this.prefForm.patchValue({ ...result, preferedTags: result.preferedTags?.join(', ') });
      }
    });
  }

  save(): void {
    const formValue = this.prefForm.value;
    const updated: TourPreference = {
      ...formValue,
      preferedTags: formValue.preferedTags?.split(',').map((t: string) => t.trim())
    };

    this.service.updatePreferences(updated).subscribe({
      next: (result: TourPreference) => {
        alert('Preferences updated successfully!');
        this.prefForm.patchValue({ ...result, preferedTags: result.preferedTags?.join(', ') });
      },
      error: (err) => {
        console.error('Failed to update preferences', err);
        alert('Failed to update preferences. Please try again.');
      }
    });
  }
}
