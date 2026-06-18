import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable } from 'rxjs';
import { UserProfile } from '@core/models/auth.models';
import { Customer, CustomerUpdatePayload, ProfileUpdatePayload } from '@core/models/customer.models';
import { ListQueryParams, PaginatedResponse } from '@core/models/catalog.models';
import { buildQueryString } from '@core/utils/api-query';
import { API_BASE_URL, API_ENDPOINTS } from './api.config';

@Injectable({ providedIn: 'root' })
export class AccountsApiService {
  private readonly http = inject(HttpClient);
  private readonly baseUrl = API_BASE_URL;

  getProfile(): Observable<UserProfile> {
    return this.http.get<UserProfile>(`${this.baseUrl}${API_ENDPOINTS.accounts.profile}`);
  }

  updateProfile(data: FormData | ProfileUpdatePayload): Observable<UserProfile> {
    return this.http.patch<UserProfile>(`${this.baseUrl}${API_ENDPOINTS.accounts.profile}`, data);
  }

  listCustomers(params: ListQueryParams = {}): Observable<PaginatedResponse<Customer>> {
    return this.http.get<PaginatedResponse<Customer>>(
      `${this.baseUrl}${API_ENDPOINTS.accounts.adminUsers}${buildQueryString({ role: 'customer', ...params })}`,
    );
  }

  updateCustomer(id: number, data: CustomerUpdatePayload): Observable<Customer> {
    return this.http.patch<Customer>(`${this.baseUrl}${API_ENDPOINTS.accounts.adminUserDetail(id)}`, data);
  }
}
