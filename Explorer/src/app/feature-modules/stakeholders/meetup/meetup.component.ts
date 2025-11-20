import { Component, OnInit } from '@angular/core';
import { StakeholdersService } from '../stakeholders.service';
import { MeetUp } from '../model/meetup.model';
import { PagedResults } from 'src/app/shared/model/paged-results.model';

@Component({
  selector: 'xp-meetup',
  templateUrl: './meetup.component.html',
  styleUrls: ['./meetup.component.css'],
})
export class MeetupComponent implements OnInit {
    meetUps: MeetUp[] = [];

    selectedMeetUp: MeetUp;
    shouldRenderMeetUpForm: boolean = false;
    shouldEdit: boolean = false;
    viewingMyMeetups: boolean = false;

    constructor(private service: StakeholdersService) { }

    ngOnInit(): void {
        this.getMeetUps();
    }

    getMeetUps(): void {
        this.service.getMeetUps().subscribe({
            next: (result: PagedResults<MeetUp>) => {
                this.meetUps = result.results;
                this.viewingMyMeetups = false;
            },
            error: () => {
            }
        })
    }

    getMyMeetUps(): void {
        this.service.getMyMeetUps().subscribe({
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
        this.service.deleteMeetUp(id).subscribe({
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
