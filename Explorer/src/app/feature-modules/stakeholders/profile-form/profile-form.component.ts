import { Component, EventEmitter, Inject, Input, OnChanges, OnInit, Output, SimpleChanges } from '@angular/core';
import { StakeholdersService } from '../stakeholders.service';
import { UploadService } from '../../../shared/upload.service';
import { PersonInfo, Profile } from '../model/profile.model';
import { ActivatedRoute } from '@angular/router';
import { FormControl, FormGroup, Validators } from '@angular/forms';


@Component({
  selector: 'xp-profile-form',
  templateUrl: './profile-form.component.html',
  styleUrls: ['./profile-form.component.css']
})
export class ProfileFormComponent implements OnChanges {
  @Output() profileUpdated = new EventEmitter<PersonInfo>();
  @Input() profile: PersonInfo;
  error: boolean = false;
  selectedImageFile: File | null = null;


  constructor(private stakeholdersService: StakeholdersService, private uploadService: UploadService){

  }

  ngOnChanges(): void {
    this.profileForm.reset();
    this.profileForm.patchValue(this.profile);
  }

  profileForm = new FormGroup({
    name: new FormControl('', [Validators.required]),
    surname: new FormControl('', [Validators.required]),
    email: new FormControl('', [Validators.required, Validators.email]),
    profileImageUrl: new FormControl(''),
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

    const profile: PersonInfo = {
      userId: this.profile.userId,
      id: this.profile.id,
      name: this.profileForm.value.name!,
      surname: this.profileForm.value.surname!,
      email: this.profileForm.value.email!,
      profileImageUrl: this.profileForm.value.profileImageUrl || "",
      biography: this.profileForm.value.biography || "",
      quote: this.profileForm.value.quote || "",
    };
    
    if(this.selectedImageFile){
      this.uploadService.uploadImage(this.selectedImageFile).subscribe({
        next: res => {
          profile.profileImageUrl = res.imageUrl;

          this.stakeholdersService.updateProfile(profile).subscribe({
            next: () => { this.profileUpdated.emit(profile); }
          });
        }
      });
    }
    else{
      this.stakeholdersService.updateProfile(profile).subscribe({
        next: () => { this.profileUpdated.emit(profile); }
      });
    }
  }

  onImageSelected(event: any){
    const file = event.target.files[0] ?? null;
    if (file) { 
      this.selectedImageFile = file;
      console.log(file.name);
    }
  }
}
