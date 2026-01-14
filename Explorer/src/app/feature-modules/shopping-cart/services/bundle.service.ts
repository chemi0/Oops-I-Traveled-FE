import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from 'src/env/environment';
import { Bundle } from '../../tour-authoring/model/bundle.model';

@Injectable({
    providedIn: 'root'
})
export class BundleService {

    private api = environment.apiHost + 'tourist/bundles';

    constructor(private http: HttpClient) { }

    getPublishedBundles(): Observable<Bundle[]> {
        return this.http.get<Bundle[]>(this.api);
    }

    getBundleById(id: number): Observable<Bundle> {
        return this.http.get<Bundle>(`${this.api}/${id}`);
    }
}
