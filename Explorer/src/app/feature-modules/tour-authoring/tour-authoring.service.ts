import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Tour } from './model/tour.model';
import { environment } from 'src/env/environment';
import { Observable } from 'rxjs';
import { PagedResults } from 'src/app/shared/model/paged-results.model';
import { Keypoint } from './model/keypoint.model';
import { Equipment } from './model/equipment.model';
import { TransportTime } from './model/transport-time.model';
import { TourSale } from './model/tour-sale.model';
import { Bundle, BundleCreation } from './model/bundle.model';
import { Facility } from '../administration/model/facility.model';
import { MapMarker } from './model/map-marker.model';

@Injectable({
  providedIn: 'root'
})
export class TourService {

  constructor(private http: HttpClient) { }

  getTours(): Observable<PagedResults<Tour>> {
    return this.http.get<PagedResults<Tour>>(environment.apiHost + 'author/tours/?page=0&pageSize=10')
  }

  getToursByCreator(): Observable<PagedResults<Tour>> {
    return this.http.get<PagedResults<Tour>>(environment.apiHost + 'author/tours/my/?page=0&pageSize=10')
  }

  deleteTour(id: number): Observable<Tour> {
    return this.http.delete<Tour>(environment.apiHost + 'author/tours/' + id);
  }

  addTour(Tour: Tour): Observable<Tour> {
    return this.http.post<Tour>(environment.apiHost + 'author/tours', Tour);
  }

  updateTour(Tour: Tour): Observable<Tour> {
    return this.http.put<Tour>(environment.apiHost + 'author/tours/' + Tour.id, Tour);
  }

  getTourById(id: number): Observable<Tour> {
    return this.http.get<Tour>(environment.apiHost + 'author/tours/' + id);
  }

  addKeypoint(tourId: number, keypoint: Keypoint): Observable<Keypoint> {
    return this.http.post<Keypoint>(environment.apiHost + 'author/tours/' + tourId + '/keypoints', keypoint);
  }

  updateKeypoint(tourId: number, keypoint: Keypoint): Observable<Keypoint> {
    return this.http.put<Keypoint>(environment.apiHost + 'author/tours/' + tourId + '/keypoints/' + keypoint.id, keypoint);
  }

  deleteKeypoint(tourId: number, keypointId: number): Observable<Keypoint> {
    return this.http.delete<Keypoint>(environment.apiHost + 'author/tours/' + tourId + '/keypoints/' + keypointId);
  }
  addEquipment(tourId: number, equipmentId: number): Observable<void> {
    return this.http.post<void>(
      environment.apiHost + `author/tours/${tourId}/equipment/${equipmentId}`,
      {}
    );
  }
  removeEquipment(tourId: number, equipmentId: number): Observable<void> {
    return this.http.delete<void>(
      environment.apiHost + `author/tours/${tourId}/equipment/${equipmentId}`
    );
  }

  getAllEquipment(page = 0, pageSize = 999): Observable<PagedResults<Equipment>> {
    return this.http.get<PagedResults<Equipment>>(
      environment.apiHost + 'author/equipment',
      { params: { page, pageSize } }
    );
  }

  publishTour(tourId: number): Observable<void> {
  return this.http.put<void>(environment.apiHost + `author/tours/${tourId}/publish`, {});
  }

  activateTour(tourId: number): Observable<void> {
    return this.http.put<void>(environment.apiHost + `author/tours/${tourId}/activate`, {});
  }
  
  archiveTour(tourId: number): Observable<void> {
    return this.http.put<void>(environment.apiHost + `author/tours/${tourId}/archive`, {});
  }

  addTransportTime(tourId: number, transportTime: TransportTime): Observable<TransportTime> {
    return this.http.post<TransportTime>(environment.apiHost + 'author/tours/' + tourId + '/transport-times', transportTime);
  }

  updateTransportTime(tourId: number, transportTime: TransportTime): Observable<TransportTime> {
    return this.http.put<TransportTime>(environment.apiHost + 'author/tours/' + tourId + '/transport-times/' + transportTime.id, transportTime);
  }

  deleteTransportTime(tourId: number, transportTimeId: number): Observable<void> {
    return this.http.delete<void>(environment.apiHost + 'author/tours/' + tourId + '/transport-times/' + transportTimeId);
  }

  // Tour Sales methods
  getSales(): Observable<PagedResults<TourSale>> {
    return this.http.get<PagedResults<TourSale>>(environment.apiHost + 'author/sales?page=0&pageSize=100');
  }

  getSaleById(id: number): Observable<TourSale> {
    return this.http.get<TourSale>(environment.apiHost + 'author/sales/' + id);
  }

  createSale(sale: TourSale): Observable<TourSale> {
    return this.http.post<TourSale>(environment.apiHost + 'author/sales', sale);
  }

  updateSale(sale: TourSale): Observable<TourSale> {
    return this.http.put<TourSale>(environment.apiHost + 'author/sales/' + sale.id, sale);
  }

  deleteSale(id: number): Observable<void> {
    return this.http.delete<void>(environment.apiHost + 'author/sales/' + id);
  }

  // Bundle methods
  getBundles(): Observable<Bundle[]> {
    return this.http.get<Bundle[]>(environment.apiHost + 'author/bundles');
  }

  getBundleById(id: number): Observable<Bundle> {
    return this.http.get<Bundle>(environment.apiHost + 'author/bundles/' + id);
  }

  createBundle(bundle: BundleCreation): Observable<Bundle> {
    return this.http.post<Bundle>(environment.apiHost + 'author/bundles', bundle);
  }

  updateBundle(id: number, bundle: BundleCreation): Observable<Bundle> {
    return this.http.put<Bundle>(environment.apiHost + 'author/bundles/' + id, bundle);
  }

  deleteBundle(id: number): Observable<void> {
    return this.http.delete<void>(environment.apiHost + 'author/bundles/' + id);
  }

  publishBundle(id: number): Observable<Bundle> {
    return this.http.put<Bundle>(environment.apiHost + 'author/bundles/publish/' + id, {});
  }

  archiveBundle(id: number): Observable<Bundle> {
    return this.http.put<Bundle>(environment.apiHost + 'author/bundles/archive/' + id, {});
  }

  // Local Places (Author's Facilities)
  getMyLocalPlaces(page: number = 0): Observable<PagedResults<Facility>> {
    return this.http.get<PagedResults<Facility>>(environment.apiHost + 'author/local-place?page=' + page + '&pageSize=5');
  }

  getAllLocalPlaces(): Observable<Facility[]> {
    return this.http.get<Facility[]>(environment.apiHost + 'author/local-place/all');
  }

  getLocalPlace(id: number): Observable<Facility> {
    return this.http.get<Facility>(environment.apiHost + 'author/local-place/' + id);
  }

  createLocalPlace(facility: Facility): Observable<Facility> {
    return this.http.post<Facility>(environment.apiHost + 'author/local-place', facility);
  }

  updateLocalPlace(id: number, facility: Facility): Observable<Facility> {
    return this.http.put<Facility>(environment.apiHost + 'author/local-place/' + id, facility);
  }

  deleteLocalPlace(id: number): Observable<void> {
    return this.http.delete<void>(environment.apiHost + 'author/local-place/' + id);
  }

  addMapMarker(tourId: number, mapMarker: MapMarker): Observable<MapMarker>{
    return this.http.post<MapMarker>(environment.apiHost + `author/tours/${tourId}/mapMarker`, mapMarker);
  }

  updateMapMarker(tourId: number, mapMarker: MapMarker): Observable<MapMarker>{
    return this.http.put<MapMarker>(environment.apiHost + `author/tours/${tourId}/mapMarker`, mapMarker);
  }

  deleteMapMarker(tourId: number): Observable<void>{
    return this.http.delete<void>(environment.apiHost + `author/tours/${tourId}/mapMarker`);
  }
}