import { Component, Input, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { TourService } from '../tour-authoring.service';
import { TransportTime, TransportType } from '../model/transport-time.model';

@Component({
    selector: 'xp-transport-time',
    templateUrl: './transport-time.component.html',
    styleUrls: ['./transport-time.component.css']
})
export class TransportTimeComponent implements OnInit {
    @Input() tourId: number = 0;
    @Input() canEdit: boolean = true;
    
    // Add this Input setter
    @Input() set initialTransportTimes(times: TransportTime[]) {
        if (times && times.length > 0) {
            this.setTransportTimes(times);
        }
    }
    
    transportTimeForm: FormGroup;
    transportTimes: TransportTime[] = [];

    transportTypes = [
        { label: 'Foot', value: TransportType.Foot },
        { label: 'Bike', value: TransportType.Bike },
        { label: 'Car', value: TransportType.Car }
    ];

    get availableTransportTypes() {
        return this.transportTypes.filter(t =>
            !this.transportTimes.some(x => x.type === t.value)
        );
    }

    constructor(private fb: FormBuilder, private service: TourService) {
        this.transportTimeForm = this.fb.group({
            type: ['', Validators.required],
            duration: [0, [Validators.required, Validators.min(0)]]
        });
    }

    ngOnInit(): void {
        // Initialize component
    }

    addTransportTime(): void {
        if (this.transportTimeForm.valid) {
            const newTransportTime: TransportTime = {
                type: this.transportTimeForm.value.type,
                duration: this.transportTimeForm.value.duration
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

    convertToTransportType(value: number): TransportType {
        return value as TransportType;
    }

    getTransportTimes(): TransportTime[] {
        return this.transportTimes;
    }

    resetForm(): void {
        this.transportTimeForm.reset({
            type: '',
            duration: 0
        });
    }

    reset(): void {
        this.transportTimes = [];
        this.resetForm();
    }

    setTransportTimes(times: TransportTime[]): void {
        this.transportTimes = times.map((t: any) => ({
            id: t.id !== undefined ? t.id : t.Id,
            type: (t.type !== undefined ? t.type : t.Type) as TransportType,
            duration: t.duration !== undefined ? t.duration : t.Duration,
            tourId: t.tourId !== undefined ? t.tourId : t.TourId
        }));
    }
}
