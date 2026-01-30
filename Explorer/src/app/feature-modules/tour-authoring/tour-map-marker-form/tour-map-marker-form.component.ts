import { Component, Input, OnInit } from '@angular/core';
import { MapMarker } from '../model/map-marker.model';
import { UtilsService } from 'src/app/shared/utils.service';

@Component({
  selector: 'xp-tour-map-marker-form',
  templateUrl: './tour-map-marker-form.component.html',
  styleUrls: ['./tour-map-marker-form.component.css']
})
export class TourMapMarkerFormComponent implements OnInit{
  @Input() mapMarker: MapMarker | null | undefined = null;

  selectedImageFile: File | null = null;
  imagePreview: string | ArrayBuffer | null = "";

  formMode: 'view' | 'edit' = 'edit'

  newImageUploaded: boolean = false;

  ngOnInit(): void {
    if(this.mapMarker?.imageUrl){
      this.imagePreview = this.mapMarker.imageUrl;
    }
  }

  constructor(
    private utilsService: UtilsService
  ) {}

  onImageSelected(event: Event): void{
    const input = event.target as HTMLInputElement;
    if(input.files){
      this.selectedImageFile = input.files[0];
      this.newImageUploaded = true;
      this.utilsService.loadImagePreview(input.files[0])
      .then(result => {
        this.imagePreview = result;
      })
      .catch(err => {
        console.error('Failed to load image preview', err);
      });
    }
  }

  onImageRemoved(): void{
    this.imagePreview = null;
    this.selectedImageFile = null;
  }

  // For parent component
  get uploadedFile(): File | null {
    return this.selectedImageFile;
  }

  get wasNewImageUploaded(): boolean {
    return this.newImageUploaded;
  }

  get currentMarkerId(): number | undefined {
    return this.mapMarker?.id;
  }
}
