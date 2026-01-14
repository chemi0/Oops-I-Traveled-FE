import { Component, OnInit } from '@angular/core';
import { StakeholdersService } from '../stakeholders.service';
import { Profile } from '../model/profile.model';
import { ActivatedRoute } from '@angular/router';
import { Wallet } from '../model/wallet.model';
import { AuthService } from 'src/app/infrastructure/auth/auth.service';


@Component({
    selector: 'xp-profile',
    templateUrl: './profile.component.html',
    styleUrls: ['./profile.component.css']
})
export class ProfileComponent implements OnInit {

    profile: Profile = {} as Profile
    shouldRenderProfileForm: boolean = false;
    wallet: Wallet | undefined;

    constructor(
        private service: StakeholdersService,
        private route: ActivatedRoute,
        private authService: AuthService
    ) { }

    ngOnInit(): void {
        const id = Number(this.route.snapshot.paramMap.get('id'));
        this.getProfile(id);
        if (this.authService.user$.value.role === 'tourist') {
            this.getWallet();
        }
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
}
