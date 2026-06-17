import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable } from 'rxjs';
import { ListQueryParams, PaginatedResponse, Seller } from '@core/models/catalog.models';
import { buildQueryString } from '@core/utils/api-query';
import { API_BASE_URL, API_ENDPOINTS } from './api.config';

@Injectable({ providedIn: 'root' })
export class VendorsApiService {
  private readonly http = inject(HttpClient);
  private readonly baseUrl = API_BASE_URL;

  listSellers(params: ListQueryParams = {}): Observable<PaginatedResponse<Seller>> {
    return this.http.get<PaginatedResponse<Seller>>(
      `${this.baseUrl}${API_ENDPOINTS.vendors.list}${buildQueryString(params)}`,
    );
  }

  getSeller(id: number): Observable<Seller> {
    return this.http.get<Seller>(`${this.baseUrl}${API_ENDPOINTS.vendors.detail(id)}`);
  }

  updateSeller(id: number, data: FormData | Partial<Seller>): Observable<Seller> {
    return this.http.patch<Seller>(`${this.baseUrl}${API_ENDPOINTS.vendors.detail(id)}`, data);
  }

  deleteSeller(id: number): Observable<void> {
    return this.http.delete<void>(`${this.baseUrl}${API_ENDPOINTS.vendors.detail(id)}`);
  }
}
