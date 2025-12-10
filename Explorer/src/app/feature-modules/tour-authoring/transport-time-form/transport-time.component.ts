import { Component, Input, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { TransportTime, TransportType } from '../model/transport-time.model';

@Component({
    selector: 'xp-transport-time',
    templateUrl: './transport-time.component.html',
    styleUrls: ['./transport-time.component.css']
})
export class TransportTimeComponent implements OnInit {
    @Input() tourId: number = 0;
    transportTimeForm: FormGroup;
    transportTimes: TransportTime[] = [];

    transportTypes = [
        { label: 'Unknown', value: TransportType.Unknown },
        { label: 'Foot', value: TransportType.Foot },
        { label: 'Bike', value: TransportType.Bike },
        { label: 'Car', value: TransportType.Car }
    ];

    get availableTransportTypes() {
        return this.transportTypes.filter(t =>
            !this.transportTimes.some(x => x.Type === t.value)
        );
    }

    constructor(private fb: FormBuilder) {
        this.transportTimeForm = this.fb.group({
            type: [TransportType.Unknown, Validators.required],
            duration: [0, [Validators.required, Validators.min(0)]]
        });
    }

    ngOnInit(): void {
        // Initialize component
    }

    addTransportTime(): void {
        if (this.transportTimeForm.valid) {
            const newTransportTime: TransportTime = {
                Id: this.transportTimes.length + 1,
                Type: this.transportTimeForm.value.type,
                Duration: this.transportTimeForm.value.duration,
                TourId: this.tourId
            };

            this.transportTimes.push(newTransportTime);
            this.resetForm();
        }
    }

    removeTransportTime(index: number): void {
        this.transportTimes.splice(index, 1);
    }

    getTransportTypeName(type: TransportType): string {
        const transportType = this.transportTypes.find(t => t.value === type);
        return transportType ? transportType.label : 'Unknown';
    }

    getTransportTimes(): TransportTime[] {
        return this.transportTimes;
    }

    resetForm(): void {
        this.transportTimeForm.reset({
            type: TransportType.Unknown,
            duration: 0
        });
    }

    reset(): void {
        this.transportTimes = [];
        this.resetForm();
    }
}
