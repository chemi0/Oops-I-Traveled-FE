import { Component, OnInit } from '@angular/core';
import { StakeholdersService } from '../stakeholders.service';
import { Profile } from '../model/profile.model';
import { ActivatedRoute } from '@angular/router';


@Component({
  selector: 'xp-profile',
  templateUrl: './profile.component.html',
  styleUrls: ['./profile.component.css']
})
export class ProfileComponent implements OnInit {

    profile: Profile = {} as Profile
    shouldRenderProfileForm: boolean = false;
  
    constructor(
        private service: StakeholdersService,
        private route: ActivatedRoute
    ) { }

    ngOnInit(): void {
        const id = Number(this.route.snapshot.paramMap.get('id'));
        this.getProfile(id);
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

    onEditClicked(profile: Profile): void {
        this.shouldRenderProfileForm = true;
    }
}
