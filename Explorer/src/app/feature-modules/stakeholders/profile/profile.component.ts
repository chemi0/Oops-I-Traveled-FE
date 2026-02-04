import { Component, ElementRef, HostListener, OnInit, ViewChild } from '@angular/core';
import { StakeholdersService } from '../stakeholders.service';
import { AuthorProfile, PersonInfo, Profile, TouristProfile } from '../model/profile.model';
import { ActivatedRoute } from '@angular/router';
import { Wallet } from '../model/wallet.model';
import { AuthService } from 'src/app/infrastructure/auth/auth.service';
import { MapMarkerMenuComponent } from '../map-marker-menu/map-marker-menu.component';
import { MatDialog } from '@angular/material/dialog';
import { MapMarker } from '../../tour-authoring/model/map-marker.model';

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

    constructor(
        private service: StakeholdersService,
        private route: ActivatedRoute,
        private authService: AuthService,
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

        const rect = element.getBoundingClientRect();
        const offset = 10;

        this.menuPosition = {
            top: rect.bottom - offset + window.scrollY + 'px',
            left: rect.right - offset + window.scrollX + 'px',  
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
}
