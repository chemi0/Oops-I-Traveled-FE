import { Component, OnInit } from '@angular/core';
import { FormBuilder, FormGroup } from '@angular/forms';
import { Router, ActivatedRoute } from '@angular/router';
import { StakeholdersService } from '../../stakeholders.service';
import { Journal, JournalCreateDto } from '../../model/journal.model';
import { UploadService } from 'src/app/shared/upload.service';
import { Validators } from '@angular/forms';

@Component({
  selector: 'app-journal-form',
  templateUrl: './journal-form.component.html',
  styleUrls: ['./journal-form.component.css'],
})
export class JournalFormComponent implements OnInit {
  journalForm!: FormGroup;
  isEditMode = false;
  journalId?: number;
  
  images: string[] = [];
  videos: string[] = [];
  isUploading = false;

  submitted = false;
  serverErrors: string[] = [];

  get f() { return this.journalForm.controls; }

  private markAllTouched() {
    Object.values(this.journalForm.controls).forEach(c => c.markAsTouched());
  }

  constructor(
    private fb: FormBuilder,
    private stakeholdersService: StakeholdersService,
    private router: Router,
    private route: ActivatedRoute,
    private uploadService: UploadService
  ) {}

  ngOnInit(): void {
    this.initForm();
    this.checkMode();
    this.prefillFromMapClick();
  }

  checkMode(): void {
    if (!this.router.url.includes('/edit/')) return;

    this.isEditMode = true;

    this.route.params.subscribe((params) => {
      this.journalId = +params['id'];

      // Ucitaj journal pa popuni formu i media
      this.stakeholdersService.getMyJournals().subscribe({
        next: (res: any) => {
          const list: Journal[] = res.results || res;
          const j = list.find(x => x.id === this.journalId);

          if (!j) {
            alert('Journal not found.');
            this.router.navigate(['/journals']);
            return;
          }

          this.populateForm(j);

          //  da ostanu uploadovani fajlovi i na edit-u
          this.images = j.images ?? [];
          this.videos = j.videos ?? [];
        },
        error: () => {
          alert('Failed to load journal.');
          this.router.navigate(['/journals']);
        }
      });
    });
  }

  private prefillFromMapClick(): void {
    if (this.isEditMode) return;

    this.route.queryParams.subscribe(async params => {
      const lat = params['lat'];
      const lng = params['lng'];
      if (lat == null || lng == null) return;

      const latN = Number(lat);
      const lngN = Number(lng);

      this.journalForm.patchValue({
        latitude: latN,
        longitude: lngN
      });

      // auto-popuni locationName (adresa + grad + drzava)
      const name = await this.reverseGeocodeFull(latN, lngN);
      if (name) {
        this.journalForm.patchValue({ locationName: name });
      }
    });
  }
  private async reverseGeocodeFull(lat: number, lng: number): Promise<string | null> {
    try {
      const url = `https://nominatim.openstreetmap.org/reverse?format=jsonv2&lat=${lat}&lon=${lng}&addressdetails=1`;
      const res = await fetch(url, { headers: { Accept: 'application/json' } });
      const data = await res.json();

      const a = data?.address;
      if (!a) return null;

      // ADRESA (bez grada/drzave)
      const house = a.house_number;
      const road = a.road || a.pedestrian || a.footway;

      const streetLine =
        road && house ? `${road} ${house}` :
        road ? `${road}` :
        null;

      // GRAD
      const city =
        a.city ||
        a.town ||
        a.village ||
        a.municipality ||
        a.city_district ||
        a.county;

      // DRZAVA
      const country = a.country;

      // sastavi: "Ulica 12, Grad, Država" ili "Grad, Država"
      const parts = [streetLine, city, country].filter(Boolean);
      if (parts.length >= 2) return parts.join(', ');

      // fallback
      const display = data?.display_name;
      if (!display) return null;
      return String(display);
    } catch {
      return null;
    }
  }




  initForm(): void {
    this.journalForm = this.fb.group({
      title: ['', [Validators.required, Validators.minLength(2)]],
      content: ['', [Validators.required, Validators.minLength(2)]],      //i za markdown
      locationName: ['', [Validators.required, Validators.minLength(2)]],
      latitude: [0],
      longitude: [0],
      publishAsBlog: [false],
    });
  }

  populateForm(journal: Journal): void {
    console.log('Populating form with:', journal);
    this.journalForm.patchValue({
      title: journal.title || '',
      content: journal.content || '',
      locationName: journal.locationName || '',
    });
  }

  async onSubmit(): Promise<void> {
    this.submitted = true;
    this.serverErrors = [];

    if (this.journalForm.invalid) {
      this.markAllTouched();
      alert('Please fix the highlighted fields.');
      return;
    }

    const formData = this.journalForm.value;

    if (this.isEditMode && this.journalId) {
      const updateDto = {
        title: formData.title || '',
        content: formData.content || '',
      };

      this.stakeholdersService
        .editJournal(this.journalId, updateDto)
        .subscribe({
          next: () => {
            alert('Journal is edited!');
            this.router.navigate(['/journals']);
          },
          error: (error) => console.error('Error:', error),
        });
    } else {
      console.log('CREATING new journal');
      const formData = this.journalForm.value;

      let lat = Number(formData.latitude ?? 0);
      let lng = Number(formData.longitude ?? 0);

      if ((!lat && !lng) || (lat === 0 && lng === 0)) {
        const coords = await this.forwardGeocode(formData.locationName);
        if (coords) {
          lat = coords.lat;
          lng = coords.lng;
          this.journalForm.patchValue({ latitude: lat, longitude: lng });
        }
      }

      const dto: JournalCreateDto = {
        title: formData.title || '',
        content: formData.content || '',     
        locationName: formData.locationName || '',  
        latitude: lat,
        longitude: lng,
        images: this.images,
        videos: this.videos,
        publishAsBlog: formData.publishAsBlog ?? false,
      };

      this.stakeholdersService.addJournal(dto).subscribe({
        next: (response) => {
          console.log('Create successful:', response);
          // alert('Journal is created!');
          this.router.navigate(['/journals']);
        },
        error: (err) => {
          console.error('Create error:', err);

          const msg =
            err?.error?.message ||
            err?.error?.title ||
            (typeof err?.error === 'string' ? err.error : null) ||
            'Create failed.';

          alert(msg);
        },
      });
    }
  }

  onCancel(): void {
    this.router.navigate(['/journals']);
  }

  private async forwardGeocode(query: string): Promise<{lat:number,lng:number} | null> {
    try {
      const q = encodeURIComponent(query);
      const url = `https://nominatim.openstreetmap.org/search?format=jsonv2&q=${q}&limit=1`;
      const res = await fetch(url, { headers: { 'Accept': 'application/json' } });
      const data = await res.json();
      if (!data?.length) return null;
      return { lat: Number(data[0].lat), lng: Number(data[0].lon) };
    } catch {
      return null;
    }
  }


  onImageSelected(event: Event) {
    const input = event.target as HTMLInputElement;
    const file = input.files?.[0];
    if (!file) return;

    this.isUploading = true;
    this.uploadService.uploadImage(file).subscribe({
      next: (res) => {
        this.images.push(res.imageUrl);
        this.isUploading = false;
        input.value = '';
      },
      error: (err) => {
        console.error('UPLOAD ERROR', err);
        alert('Image upload failed');
        this.isUploading = false;
      }
    });
  }

  onVideoSelected(event: Event) {
    const input = event.target as HTMLInputElement;
    const file = input.files?.[0];
    if (!file) return;

    this.isUploading = true;
    this.uploadService.uploadVideo(file).subscribe({
      next: (res) => {
        this.videos.push(res.videoUrl);
        this.isUploading = false;
        input.value = '';
      },
      error: (err) => {
        console.error(err);
        alert('Video upload failed');
        this.isUploading = false;
      }
    });
  }

  removeImage(url: string) {
    this.images = this.images.filter(x => x !== url);
  }

  removeVideo(url: string) {
    this.videos = this.videos.filter(x => x !== url);
  }

  private insertAtCursor(text: string) {
    const ctrl = this.journalForm.get('content');
    const cur = ctrl?.value ?? '';
    ctrl?.setValue(cur + '\n' + text + '\n');
    ctrl?.markAsDirty();
  }

  insertImageToContent(url: string) {
    this.insertAtCursor(`![image](${url})`);
  }

  insertVideoToContent(url: string) {
    this.insertAtCursor(`<video controls src="${url}" style="max-width:100%; border-radius:10px;"></video>`);
  }

}
