import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable } from 'rxjs';
import { CheckoutRequest, Order, OrderStatus } from '@core/models/commerce.models';
import { ListQueryParams, PaginatedResponse } from '@core/models/catalog.models';
import { buildQueryString } from '@core/utils/api-query';
import { API_BASE_URL, API_ENDPOINTS } from './api.config';

@Injectable({ providedIn: 'root' })
export class OrdersApiService {
  private readonly http = inject(HttpClient);
  private readonly baseUrl = API_BASE_URL;

  listOrders(params: ListQueryParams = {}): Observable<PaginatedResponse<Order>> {
    return this.http.get<PaginatedResponse<Order>>(
      `${this.baseUrl}${API_ENDPOINTS.orders.list}${buildQueryString(params)}`,
    );
  }

  getOrder(id: number): Observable<Order> {
    return this.http.get<Order>(`${this.baseUrl}${API_ENDPOINTS.orders.detail(id)}`);
  }

  checkout(payload: CheckoutRequest = {}): Observable<Order> {
    return this.http.post<Order>(`${this.baseUrl}${API_ENDPOINTS.orders.checkout}`, payload);
  }

  cancelOrder(id: number): Observable<Order> {
    return this.http.post<Order>(`${this.baseUrl}${API_ENDPOINTS.orders.cancel(id)}`, {});
  }

  updateStatus(id: number, status: OrderStatus): Observable<Order> {
    return this.http.patch<Order>(`${this.baseUrl}${API_ENDPOINTS.orders.status(id)}`, { status });
  }
}
