import { Component, OnInit } from '@angular/core';
import { StakeholdersService } from '../stakeholders.service';
import { MeetUp } from '../model/meetup.model';
import { PagedResults } from 'src/app/shared/model/paged-results.model';
import { AuthService } from 'src/app/infrastructure/auth/auth.service';
import { User } from 'src/app/infrastructure/auth/model/user.model';

@Component({
  selector: 'xp-meetup',
  templateUrl: './meetup.component.html',
  styleUrls: ['./meetup.component.css'],
})
export class MeetupComponent implements OnInit {
    user: User | undefined;

    meetUps: MeetUp[] = [];

    selectedMeetUp: MeetUp;
    shouldRenderMeetUpForm: boolean = false;
    shouldEdit: boolean = false;
    viewingMyMeetups: boolean = false;

    constructor(private service: StakeholdersService, private authService: AuthService) { }

    ngOnInit(): void {
        this.authService.user$.subscribe(user => {
        this.user = user;
        });
        this.getMeetUps();
    }

    getMeetUps(): void {
        this.service.getMeetUps(this.user?.role || '').subscribe({
            next: (result: PagedResults<MeetUp>) => {
                this.meetUps = result.results;
                this.viewingMyMeetups = false;
            },
            error: () => {
            }
        })
    }

    getMyMeetUps(): void {
        this.service.getMyMeetUps(this.user?.role || '').subscribe({
            next: (result: PagedResults<MeetUp>) => {
                this.meetUps = result.results;
                this.viewingMyMeetups = true;
            },
            error: () => {
            }
        })
    }

    onMeetUpUpdated(): void {
        if (this.viewingMyMeetups) {
            this.getMyMeetUps();
            this.shouldRenderMeetUpForm = false;
            return;
        }
        this.getMeetUps();
        this.shouldRenderMeetUpForm = false;
    }

    deleteMeetUp(id: number): void {
        this.service.deleteMeetUp(this.user?.role || '', id).subscribe({
            next: () => {
                this.getMeetUps();
            },
        })
    }

    onEditClicked(mu: MeetUp): void {
        this.selectedMeetUp = mu;
        this.shouldRenderMeetUpForm = true;
        this.shouldEdit = true;
    }

    onAddClicked(): void {
        this.shouldEdit = false;
        this.shouldRenderMeetUpForm = true;
    }
}
