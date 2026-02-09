import { Component, ElementRef, HostListener, OnInit, ViewChild } from '@angular/core';
import { StakeholdersService } from '../stakeholders.service';
import { AuthorProfile, PersonInfo, Profile, TouristProfile } from '../model/profile.model';
import { ActivatedRoute, Router } from '@angular/router';
import { Wallet } from '../model/wallet.model';
import { AuthService } from 'src/app/infrastructure/auth/auth.service';
import { MapMarkerMenuComponent } from '../map-marker-menu/map-marker-menu.component';
import { MatDialog } from '@angular/material/dialog';
import { MapMarker } from '../../tour-authoring/model/map-marker.model';
import { marked } from 'marked';
import { Blog } from '../../blog/model/blog.model';
import { Tour } from '../../tour-authoring/model/tour.model';

export interface PopupPosition {
  top: string;
  left: string;
}

@Component({
    selector: 'xp-profile',
    templateUrl: './profile.component.html',
    styleUrls: ['./profile.component.css']
})
export class ProfileComponent implements OnInit {

    profile: Profile = {} as Profile
    shouldRenderProfileForm: boolean = false;
    wallet: Wallet | undefined;
    showMapMarkerMenu: boolean = false;
    menuPosition: PopupPosition;
    @ViewChild('mapMarkerMenu', {static: false}) mapMarkerMenu!: ElementRef;
    @ViewChild('markerCollection', { static: false }) markerCollection!: ElementRef<HTMLDivElement>;
    tourPlaceholderImage: string = 'assets/images/tour-placeholder.jpg';

    constructor(
        private service: StakeholdersService,
        private route: ActivatedRoute,
        private authService: AuthService,
        private router: Router
        ,
    ) { }

    ngOnInit(): void {
        const id = Number(this.route.snapshot.paramMap.get('id'));
        this.getProfile(id);
        if (this.authService.user$.value.role === 'tourist') {
            this.getWallet();
        }
    }

    onProfileUpdated(updatedPersonInfo: PersonInfo): void{
        this.profile = this.updatePersonInfo(this.profile, updatedPersonInfo);
        this.shouldRenderProfileForm = false;
    }

    private updatePersonInfo(currentProfile: Profile, personInfo: PersonInfo): Profile{
        return {
            ...currentProfile,
            name: personInfo.name,
            surname: personInfo.surname,
            email: personInfo.email,
            profileImageUrl: personInfo.profileImageUrl,
            biography: personInfo.biography,
            quote: personInfo.quote,
        };
    }

    getProfile(id: number): void {
        this.service.getProfile(id).subscribe({
            next: (result: Profile) => {
                this.profile = result;
            },
            error: () => {

            }
        })
    }

    getWallet(): void {
        this.service.getMyWallet().subscribe({
            next: (result: Wallet) => {
                this.wallet = result;
            },
            error: () => {
                console.log('Error fetching wallet');
            }
        })
    }

    onEditClicked(profile: Profile): void {
        this.shouldRenderProfileForm = true;
    }

    // ===================== MAP MARKER MENU LOGIC
    openMarkerCollection(event: MouseEvent, element: HTMLElement): void{
        event.stopPropagation();

        if(this.showMapMarkerMenu){
            this.showMapMarkerMenu = false;
            return;
        }

        const parent = element.parentElement; // avatar-container
        const rect = element.getBoundingClientRect();
        const parentRect = parent!.getBoundingClientRect();
        const offset_y = -130; // malo hardcoded whoops
        const offset_x = 30; // malo hardcoded whoops

        this.menuPosition = {
            top: rect.bottom + offset_y + 'px',
            left: rect.left + offset_x + 'px',
    };
        this.showMapMarkerMenu = true;
    }


    onActiveMarkerChanged(newActiveMarker: MapMarker): void{
        this.profile = {
        ...this.profile,
        activeMapMarker: newActiveMarker,
        };
    }

    @HostListener('document:click', ['$event'])
    onDocumentClick(event: MouseEvent) {
        this.showMapMarkerMenu = false;
    }

    isTourist(profile: Profile): profile is TouristProfile {
        return this.service.isTourist(profile);
    }

    isAuthor(profile: Profile): profile is AuthorProfile {
        return this.service.isAuthor(profile);
    }

    get touristProfile(): TouristProfile | null {
        return this.isTourist(this.profile) ? this.profile : null;
    }
    


    // Marker collection
    scrollMarkers(direction: number) {
        const container = this.markerCollection.nativeElement;
        const marker = container.querySelector<HTMLElement>('.marker-item');

        if (!marker) return;

        const style = getComputedStyle(marker);
        const markerWidth = marker.offsetWidth;
        const gap = parseInt(style.marginRight) || 20; // fallback to 20px if not set
        const scrollAmount = markerWidth + gap;

        container.scrollBy({ left: direction * scrollAmount, behavior: 'smooth' });
    }

    // For blog desc
    markdownToPlain(md: string): string {
        const html = marked.parse(md || '');
        const tmp = document.createElement('div');
        tmp.innerHTML = html;
        return tmp.textContent || tmp.innerText || '';
    }

    getBlogDescription(blog: Blog): string {
        if (!blog.description) return '';
        const plain = this.markdownToPlain(blog.description);
        return plain.length > 100 ? plain.slice(0, 100) + '...' : plain;
    }

    // Other utils
    isViewingOwnProfile(): boolean {
        const currentUser = this.authService.user$.value;
        if (!currentUser || !this.profile) return false;
        return currentUser.id === this.profile.userId;
    }

    viewBlog(blog: Blog): void{
        this.router.navigate(['/blogs', blog.id]);
    }

    viewTour(tour: Tour): void{
        this.router.navigate(['/tour-details', tour.id]);
    }
}
