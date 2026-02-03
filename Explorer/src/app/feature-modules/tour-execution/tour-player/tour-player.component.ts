import { Component, Input, OnInit } from '@angular/core';

declare var YT: any;

@Component({
  selector: 'tour-player',
  templateUrl: 'tour-player.component.html',
  styleUrls: ['tour-player.component.css']
})
export class TourPlayerComponent implements OnInit {
  @Input() playlistId: string = 'PLOHoVaTp8R7d3L_pjuwIa6nRh4tH5nI4x'; // default playlist

  player: any;
  isPlaying: boolean = false;

  ngOnInit() {
    const tag = document.createElement('script');
    tag.src = "https://www.youtube.com/iframe_api";
    document.body.appendChild(tag);

    (window as any).onYouTubeIframeAPIReady = () => {
      this.player = new YT.Player('yt-player', {
        height: '0', // sakrivamo video
        width: '0',
        playerVars: {
          listType: 'playlist',
          list: this.playlistId,
          autoplay: 0,
          controls: 0,
          modestbranding: 1,
          rel: 0
        },
        events: {
          onReady: (event: any) => console.log('YouTube Player Ready')
        }
      });
    };
  }

  playPause() {
    if (!this.player) return;

    if (this.isPlaying) {
      this.player.pauseVideo();
    } else {
      this.player.playVideo();
    }
    this.isPlaying = !this.isPlaying;
  }

  next() { if (this.player) this.player.nextVideo(); }
  prev() { if (this.player) this.player.previousVideo(); }
}
