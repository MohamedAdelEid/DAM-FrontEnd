import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable } from 'rxjs';
import { ListQueryParams, PaginatedResponse, Seller } from '@core/models/catalog.models';
import { SellerOrder, SellerStats } from '@core/models/seller.models';
import { buildQueryString } from '@core/utils/api-query';
import { API_BASE_URL, API_ENDPOINTS } from './api.config';

@Injectable({ providedIn: 'root' })
export class SellerApiService {
  private readonly http = inject(HttpClient);
  private readonly baseUrl = API_BASE_URL;

  getStats(): Observable<SellerStats> {
    return this.http.get<SellerStats>(`${this.baseUrl}${API_ENDPOINTS.seller.stats}`);
  }

  getMyStore(): Observable<Seller> {
    return this.http.get<Seller>(`${this.baseUrl}${API_ENDPOINTS.vendors.me}`);
  }

  createStore(data: FormData | StoreCreatePayload): Observable<Seller> {
    return this.http.post<Seller>(`${this.baseUrl}${API_ENDPOINTS.vendors.me}`, data);
  }

  updateStore(data: FormData | Partial<Seller>): Observable<Seller> {
    return this.http.patch<Seller>(`${this.baseUrl}${API_ENDPOINTS.vendors.me}`, data);
  }

  listOrders(params: ListQueryParams = {}): Observable<PaginatedResponse<SellerOrder>> {
    return this.http.get<PaginatedResponse<SellerOrder>>(
      `${this.baseUrl}${API_ENDPOINTS.orders.sellerList}${buildQueryString(params)}`,
    );
  }

  getOrder(id: number): Observable<SellerOrder> {
    return this.http.get<SellerOrder>(`${this.baseUrl}${API_ENDPOINTS.orders.sellerDetail(id)}`);
  }
}

export interface StoreCreatePayload {
  store_name: string;
  description?: string;
}
