import { Component, EventEmitter, Inject, Input, OnChanges, OnInit, Output, SimpleChanges } from '@angular/core';
import { StakeholdersService } from '../stakeholders.service';
import { Profile } from '../model/profile.model';
import { ActivatedRoute } from '@angular/router';
import { FormControl, FormGroup, Validators } from '@angular/forms';


@Component({
  selector: 'xp-profile-form',
  templateUrl: './profile-form.component.html',
  styleUrls: ['./profile-form.component.css']
})
export class ProfileFormComponent implements OnChanges {
  @Output() profileUpdated = new EventEmitter<null>();
  @Input() profile: Profile;
  error: boolean = false;

  constructor(private service: StakeholdersService){

  }

  ngOnChanges(): void {
    this.profileForm.reset();
    this.profileForm.patchValue(this.profile);
  }

  profileForm = new FormGroup({
    name: new FormControl('', [Validators.required]),
    surname: new FormControl('', [Validators.required]),
    email: new FormControl('', [Validators.required, Validators.email]),
    profileImagePath: new FormControl(''),
    biography: new FormControl(''),
    quote: new FormControl(''),
  });

  updateProfile(): void {
    this.error = false;
    if(this.profileForm.invalid){
      this.profileForm.markAllAsTouched();
      this.error = true;
      return;
    }
    const profile: Profile = {
      name: this.profileForm.value.name!,
      surname: this.profileForm.value.surname!,
      email: this.profileForm.value.email!,
      profileImagePath: this.profileForm.value.profileImagePath || "",
      biography: this.profileForm.value.biography || "",
      quote: this.profileForm.value.quote || "",
    };
    profile.id = this.profile.id;
    profile.userId = this.profile.userId;
    this.service.updateProfile(profile).subscribe({
      next: () => { this.profileUpdated.emit(); }
    });
  }
}
