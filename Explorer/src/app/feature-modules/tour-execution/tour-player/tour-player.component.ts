import {
  AfterViewInit,
  Component,
  Input,
  OnDestroy
} from '@angular/core';

declare global {
  interface Window {
    YT: any;
    onYouTubeIframeAPIReady: any;
  }
}

@Component({
  selector: 'tour-player',
  templateUrl: './tour-player.component.html',
  styleUrls: ['./tour-player.component.css']
})
export class TourPlayerComponent implements AfterViewInit, OnDestroy {

  @Input() playlistId!: string;

  player: any = null;
  isPlaying = false;

  // prikaz levo od dugmeta
  currentTrackTitle = '';
  currentTrackArtist = '';

  private apiLoaded = false;

  private playerState: number | null = null;

  /* -------------------- lifecycle -------------------- */

  ngAfterViewInit(): void {
    this.initYouTubeAPI();
  }

  ngOnDestroy(): void {
    if (this.player) {
      this.player.destroy();
    }
  }

  /* -------------------- init -------------------- */

  private initYouTubeAPI(): void {
    if (window.YT && window.YT.Player) {
      this.createPlayer();
      return;
    }

    if (this.apiLoaded) return;
    this.apiLoaded = true;

    const tag = document.createElement('script');
    tag.src = 'https://www.youtube.com/iframe_api';
    document.body.appendChild(tag);

    window.onYouTubeIframeAPIReady = () => {
      this.createPlayer();
    };
  }

  private createPlayer(): void {
    this.player = new window.YT.Player('yt-player', {
      height: '0',
      width: '0',
      playerVars: {
        listType: 'playlist',
        list: this.playlistId,
        autoplay: 0,
        controls: 0,
        modestbranding: 1
      },
      events: {
        onReady: () => {
          // NE autoplay — mora klik zbog browser policy-ja
        },
        onStateChange: (event: any) => this.onStateChange(event)
      }
    });
  }

  /* -------------------- controls -------------------- */

  playPause(): void {
  if (!this.player) return;

  const YT = window.YT;

  const state = this.player.getPlayerState();

  if (state === YT.PlayerState.PLAYING) {
    this.player.pauseVideo();
  } else {
    this.player.playVideo();
  }
}


  next(): void {
    this.player?.nextVideo();
  }

  prev(): void {
    this.player?.previousVideo();
  }

  /* -------------------- state -------------------- */

  private onStateChange(event: any): void {
  this.playerState = event.data;

  const YT = window.YT;

  this.isPlaying = this.playerState === YT.PlayerState.PLAYING;

  if (this.playerState === YT.PlayerState.PLAYING) {
    this.updateTrackInfo();
  }
}

  /* -------------------- track info -------------------- */

  private updateTrackInfo(): void {
    if (!this.player?.getVideoData) return;

    const data = this.player.getVideoData();

    // YouTube često vraća: "Artist - Song"
    if (data?.title?.includes(' - ')) {
      const parts = data.title.split(' - ');
      this.currentTrackArtist = parts[0];
      this.currentTrackTitle = parts.slice(1).join(' - ');
    } else {
      this.currentTrackTitle = data?.title || '';
      this.currentTrackArtist = data?.author || '';
    }
  }
}
