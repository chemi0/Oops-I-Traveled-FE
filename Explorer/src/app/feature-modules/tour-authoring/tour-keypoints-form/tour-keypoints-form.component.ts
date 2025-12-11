import { Component, OnInit, Input } from '@angular/core';
import { Tour } from '../model/tour.model';
import { Keypoint } from '../model/keypoint.model';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { TourService } from '../tour-authoring.service';
import { MatSnackBar } from '@angular/material/snack-bar';
import { UploadService } from 'src/app/shared/upload.service';

@Component({
  selector: 'xp-tour-keypoints-form',
  templateUrl: './tour-keypoints-form.component.html',
  styleUrls: ['./tour-keypoints-form.component.css']
})
export class TourKeypointsFormComponent implements OnInit {
  @Input() tour: Tour;
  currentKeypoint: Keypoint;
  keypointForm: FormGroup;
  selectedImageFile: File | null = null;
  imagePreview: string | ArrayBuffer | null;
  isEditMode: boolean = false;

  constructor(
    private fb: FormBuilder,
    private tourService: TourService,
    private snackBar: MatSnackBar,
    private uploadService: UploadService
  ){
    this.keypointForm = this.fb.group({
      title: ['', [Validators.required]],
      description: [''],
      imageUrl: [''],
      secret: [''],
      latitude: [44.787197, [Validators.required, Validators.min(-90), Validators.max(90)]],
      longitude: [20.457273, [Validators.required, Validators.min(-180), Validators.max(180)]],
    });
  }

  ngOnInit(): void{
    if(this.tour.keypoints){
      this.currentKeypoint = this.tour.keypoints[0];
    }
  }

  onSubmit(): void{
    if(this.keypointForm.valid){
      var keypointData = this.prepareKeypointData();

      if(this.isEditMode && this.currentKeypoint){
        this.updateKeypoint(keypointData);
      }
      else{
        this.addKeypoint(keypointData);
      }
    }
    else {
      this.showMessage('Please fill in all required fields corectly', 'error');
    }
  }

  showMessage(message: string, type: 'success' | 'error'): void {
    this.snackBar.open(message, 'Close', {
      duration: 3000,
      panelClass: type === 'success' ? 'success-snackbar' : 'error-snackbar'
    });
  }

  updateKeypoint(keypoint: Keypoint): void {
    // Check if the user selected a new image
    const upload$ = this.selectedImageFile
      ? this.uploadService.uploadImage(this.selectedImageFile)
      : null;

    const update$ = (imageUrl?: string) => {
      keypoint.imageUrl = imageUrl ?? this.currentKeypoint.imageUrl;

      this.tourService.updateKeypoint(this.tour.id, keypoint).subscribe({
        next: (updatedKeypoint) => {
          const index = this.tour.keypoints.findIndex(k => k === this.currentKeypoint);
          if (index !== -1) {
            this.tour.keypoints[index] = updatedKeypoint;
          }
          this.showMessage('Keypoint updated successfully!', 'success');
        },
        error: (err) => {
          this.showMessage('Error updating keypoint: ' + err.message, 'error');
        }
      });
    };

    if (upload$) {
      // If new image selected, upload it first
      upload$.subscribe({
        next: (res) => update$(res.imageUrl),
        error: (err) => this.showMessage('Image upload failed: ' + err.message, 'error')
      });
    } else {
      update$();
    }
  }

  addKeypoint(keypoint: Keypoint): void {
    if(this.selectedImageFile){
      this.uploadService.uploadImage(this.selectedImageFile).subscribe({
        next: (res) => {
          keypoint.imageUrl = res.imageUrl;

          this.tourService.addKeypoint(this.tour.id, keypoint).subscribe({
            next: (addedKeypoint) => {
              this.tour.keypoints.push(addedKeypoint);
              this.showMessage('Keypoint added successfully!', 'success');
            },
            error: (err) => {
              this.showMessage('Error adding keypoint: ' + err.message, 'error');
            }
          });
        }
      });
    }
  }

  resetForm(): void {
    if (this.isEditMode && this.currentKeypoint) {
      // Restore the form with the selected keypoint's original data
      this.keypointForm.patchValue({
        title: this.currentKeypoint.title,
        description: this.currentKeypoint.description,
        imageUrl: this.currentKeypoint.imageUrl,
        secret: this.currentKeypoint.secret,
        latitude: this.currentKeypoint.latitude,
        longitude: this.currentKeypoint.longitude
      });
    } else {
      // Reset for a new keypoint
      this.keypointForm.reset({
        title: '',
        description: '',
        imageUrl: '',
        secret: '',
        latitude: 44.787197,
        longitude: 20.457273 
      });
      this.imagePreview = null;
    }
    this.selectedImageFile = null;
  }

  prepareKeypointData(): Keypoint {
    const formValue = this.keypointForm.value;
    const keypoint: Keypoint = {
      id: this.currentKeypoint?.id || 0,
      title: formValue.title,
      description: formValue.description,
      imageUrl: "",
      secret: formValue.secret,
      latitude: formValue.latitude,
      longitude: formValue.longitude
    }

    return keypoint;
  }

  onImageSelected(event: Event): void {
    const input = event.target as HTMLInputElement;
    if (input.files) {
      this.selectedImageFile = input.files[0];

      const reader = new FileReader();
      reader.onload = () => {
        this.imagePreview = reader.result;
      };
      reader.readAsDataURL(this.selectedImageFile);
    }
  }

  newKeypoint(){
    this.isEditMode = false;
    this.resetForm();
  }

  selectKeypoint(keypoint: Keypoint): void {
      this.isEditMode = true;
      this.currentKeypoint = keypoint;

      this.keypointForm.patchValue({
        title: keypoint.title,
        description: keypoint.description,
        imageUrl: keypoint.imageUrl,
        secret: keypoint.secret,
        latitude: keypoint.latitude,
        longitude: keypoint.longitude
      });
  }
}
