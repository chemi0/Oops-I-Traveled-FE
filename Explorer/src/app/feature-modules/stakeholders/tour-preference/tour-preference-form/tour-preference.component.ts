import { Component, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { StakeholdersService } from '../../stakeholders.service';
import { TourPreference } from '../model/tour-preference.model';

@Component({
  selector: 'xp-tour-preference',
  templateUrl: './tour-preference.component.html',
  styleUrls: ['./tour-preference.component.css'],
})
export class TourPreferenceComponent implements OnInit {
  prefForm!: FormGroup;
  loading = true;
  saving = false;

  // Dodate promenljive za UI
  difficultyValue: number = 0;
  suggestedTags: string[] = [
    'priroda',
    'planina',
    'more',
    'grad',
    'istorija',
    'kultura',
    'avantura',
    'opuštanje',
    'hrana',
    'vino',
    'fotografija',
    'šetnja',
    'biciklizam',
    'kampovanje',
    'noćni život',
    'muzeji',
    'crkve',
    'plaža',
    'jezero',
    'rijeka',
    'vodopad',
    'pećine',
    'zimski sportovi',
  ];

  constructor(private fb: FormBuilder, private service: StakeholdersService) {}

  ngOnInit(): void {
    this.initForm();
    this.getPreferences();
  }

  private initForm(): void {
    this.prefForm = this.fb.group({
      id: [],
      userId: [],
      difficulty: [0, [Validators.min(0), Validators.max(5)]],
      walkRating: [0, [Validators.min(0), Validators.max(3)]],
      bicycleRating: [0, [Validators.min(0), Validators.max(3)]],
      carRating: [0, [Validators.min(0), Validators.max(3)]],
      boatRating: [0, [Validators.min(0), Validators.max(3)]],
      preferedTags: [''],
    });

    // Pratimo promene u difficulty polju za slider
    this.prefForm.get('difficulty')?.valueChanges.subscribe((value) => {
      this.difficultyValue = value || 0;
    });

    // Inicijalizujemo difficultyValue sa početnom vrednošću
    this.difficultyValue = this.prefForm.get('difficulty')?.value || 0;
  }

  getPreferences(): void {
    this.service.getPreferences().subscribe({
      next: (result: TourPreference) => {
        if (result) {
          this.prefForm.patchValue({
            ...result,
            preferedTags: result.preferedTags?.join(', ') || '',
          });
          this.difficultyValue = result.difficulty || 0;
        }
        this.loading = false;
      },
      error: (err) => {
        console.error('Failed to load preferences', err);
        this.loading = false;
        // Ako nema preferencija, ostavljamo formu praznu
      },
    });
  }

  // Funkcija za slider
  updateDifficultyValue(event: any): void {
    const value = parseFloat(event.target.value);
    this.difficultyValue = value;
    this.prefForm.get('difficulty')?.setValue(value, { emitEvent: true });
  }

  // Funkcije za tagove
  getTagsArray(): string[] {
    const tagsValue = this.prefForm.get('preferedTags')?.value;
    if (!tagsValue || tagsValue.trim() === '') return [];

    return tagsValue
      .split(',')
      .map((tag: string) => tag.trim())
      .filter((tag: string) => tag.length > 0);
  }

  addSuggestionTag(tag: string): void {
    const currentTags = this.prefForm.get('preferedTags')?.value || '';
    const tagsArray = this.getTagsArray();

    // Proveri da li tag već postoji
    if (!tagsArray.includes(tag)) {
      const newTags = tagsArray.length > 0 ? `${currentTags}, ${tag}` : tag;

      this.prefForm.get('preferedTags')?.setValue(newTags);
    }
  }

  removeTag(tagToRemove: string): void {
    const tagsArray = this.getTagsArray();
    const filteredTags = tagsArray.filter((tag) => tag !== tagToRemove);
    this.prefForm.get('preferedTags')?.setValue(filteredTags.join(', '));
  }

  addTag(event?: KeyboardEvent): void {
    if (event) {
      event.preventDefault();
    }

    const inputElement = document.querySelector(
      '.tags-input'
    ) as HTMLInputElement;
    const newTag = inputElement?.value.trim();

    if (newTag && newTag !== '') {
      const currentTags = this.prefForm.get('preferedTags')?.value || '';
      const tagsArray = this.getTagsArray();

      if (!tagsArray.includes(newTag)) {
        const newTags =
          tagsArray.length > 0 ? `${currentTags}, ${newTag}` : newTag;

        this.prefForm.get('preferedTags')?.setValue(newTags);
        inputElement.value = '';
      }
    }
  }

  // Resetovanje forme na podrazumevano
  resetForm(): void {
    if (
      confirm(
        'Da li ste sigurni da želite da resetujete sve preferencije na podrazumevane vrednosti?'
      )
    ) {
      this.prefForm.reset({
        difficulty: 0,
        walkRating: 0,
        bicycleRating: 0,
        carRating: 0,
        boatRating: 0,
        preferedTags: '',
      });
      this.difficultyValue = 0;
    }
  }

  save(): void {
    if (this.prefForm.invalid) {
      this.markFormGroupTouched(this.prefForm);
      return;
    }

    this.saving = true;

    const formValue = this.prefForm.value;
    const updated: TourPreference = {
      ...formValue,
      difficulty: parseFloat(formValue.difficulty) || 0,
      walkRating: parseInt(formValue.walkRating) || 0,
      bicycleRating: parseInt(formValue.bicycleRating) || 0,
      carRating: parseInt(formValue.carRating) || 0,
      boatRating: parseInt(formValue.boatRating) || 0,
      preferedTags: formValue.preferedTags
        ? formValue.preferedTags
            .split(',')
            .map((t: string) => t.trim())
            .filter((t: string) => t.length > 0)
        : [],
    };

    this.service.updatePreferences(updated).subscribe({
      next: (result: TourPreference) => {
        this.prefForm.patchValue({
          ...result,
          preferedTags: result.preferedTags?.join(', ') || '',
        });
        this.saving = false;

        // Prikaži uspešnu poruku
        this.showSuccessMessage('Preferencije su uspešno sačuvane!');
      },
      error: (err) => {
        console.error('Failed to update preferences', err);
        this.saving = false;
        this.showErrorMessage(
          'Došlo je do greške prilikom čuvanja preferencija. Pokušajte ponovo.'
        );
      },
    });
  }

  // Pomocne funkcije za validaciju
  private markFormGroupTouched(formGroup: FormGroup): void {
    Object.values(formGroup.controls).forEach((control) => {
      control.markAsTouched();
      if (control instanceof FormGroup) {
        this.markFormGroupTouched(control);
      }
    });
  }

  // Funkcije za prikaz poruka (možete koristiti toast/snackbar umesto alert)
  private showSuccessMessage(message: string): void {
    // Možete koristiti Angular Material Snackbar ili custom toast
    alert(message); // Za sada koristimo alert, možete promeniti
  }

  private showErrorMessage(message: string): void {
    alert(message); // Za sada koristimo alert, možete promeniti
  }

  // Getteri za lakši pristup u template-u
  get difficultyControl() {
    return this.prefForm.get('difficulty');
  }

  get walkRatingControl() {
    return this.prefForm.get('walkRating');
  }

  get bicycleRatingControl() {
    return this.prefForm.get('bicycleRating');
  }

  get carRatingControl() {
    return this.prefForm.get('carRating');
  }

  get boatRatingControl() {
    return this.prefForm.get('boatRating');
  }

  get preferedTagsControl() {
    return this.prefForm.get('preferedTags');
  }

  // Getter za ukupan broj tagova
  get tagsCount(): number {
    return this.getTagsArray().length;
  }

  // Getter za prosečnu ocenu transporta
  get averageTransportRating(): number {
    const ratings = [
      this.prefForm.get('walkRating')?.value || 0,
      this.prefForm.get('bicycleRating')?.value || 0,
      this.prefForm.get('carRating')?.value || 0,
      this.prefForm.get('boatRating')?.value || 0,
    ];

    const sum = ratings.reduce((acc, val) => acc + val, 0);
    return ratings.length > 0 ? sum / ratings.length : 0;
  }
}
