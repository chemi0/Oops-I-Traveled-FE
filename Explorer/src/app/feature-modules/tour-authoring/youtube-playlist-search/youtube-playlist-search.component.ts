import { Component, EventEmitter, Input, OnInit, Output } from '@angular/core';
import { FormControl } from '@angular/forms';
import { MatSnackBar } from '@angular/material/snack-bar';
import { debounceTime, distinctUntilChanged, switchMap, catchError } from 'rxjs/operators';
import { of } from 'rxjs';
import { YouTubeService, YouTubePlaylistDto } from '../youtube.service';

@Component({
  selector: 'xp-youtube-playlist-search',
  templateUrl: './youtube-playlist-search.component.html',
  styleUrls: ['./youtube-playlist-search.component.css']
})
export class YouTubePlaylistSearchComponent implements OnInit {
  @Input() selectedPlaylistId?: string;
  @Input() canEdit: boolean = true;
  @Output() playlistSelected = new EventEmitter<string>();

  searchControl = new FormControl('');
  searchResults: YouTubePlaylistDto[] = [];
  selectedPlaylist: YouTubePlaylistDto | null = null;
  isSearching = false;

  constructor(
    private youtubeService: YouTubeService,
    private snackBar: MatSnackBar
  ) {}

  ngOnInit(): void {
    // Load selected playlist if ID is provided
    if (this.selectedPlaylistId) {
      this.loadPlaylistDetails(this.selectedPlaylistId);
    }

    // Setup search with debounce
    this.searchControl.valueChanges
      .pipe(
        debounceTime(500),
        distinctUntilChanged(),
        switchMap(query => {
          if (!query || query.length < 3) {
            this.searchResults = [];
            return of([]);
          }
          
          this.isSearching = true;
          return this.youtubeService.searchPlaylists(query).pipe(
            catchError(err => {
              this.showMessage('Error searching playlists: ' + (err.error?.message || err.message));
              this.isSearching = false;
              return of([]);
            })
          );
        })
      )
      .subscribe(results => {
        this.searchResults = results;
        this.isSearching = false;
      });

    // Disable search if not editable
    if (!this.canEdit) {
      this.searchControl.disable();
    }
  }

  loadPlaylistDetails(playlistId: string): void {
    this.youtubeService.getPlaylistDetails(playlistId).subscribe({
      next: (playlist) => {
        this.selectedPlaylist = playlist;
      },
      error: (err) => {
        this.showMessage('Error loading playlist: ' + (err.error?.message || err.message));
      }
    });
  }

  selectPlaylist(playlist: YouTubePlaylistDto): void {
    this.selectedPlaylist = playlist;
    this.searchResults = [];
    this.searchControl.setValue('');
    this.playlistSelected.emit(playlist.id);
    this.showMessage(`Selected playlist: ${playlist.title}`, 2000);
  }

  clearSelection(): void {
    this.selectedPlaylist = null;
    this.playlistSelected.emit('');
  }

  private showMessage(message: string, duration: number = 3000): void {
    this.snackBar.open(message, 'Close', { duration });
  }
}