import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable } from 'rxjs';
import { Cart } from '@core/models/commerce.models';
import { ListQueryParams, PaginatedResponse } from '@core/models/catalog.models';
import { buildQueryString } from '@core/utils/api-query';
import { API_BASE_URL, API_ENDPOINTS } from './api.config';

@Injectable({ providedIn: 'root' })
export class CartApiService {
  private readonly http = inject(HttpClient);
  private readonly baseUrl = API_BASE_URL;

  getCart(): Observable<Cart> {
    return this.http.get<Cart>(`${this.baseUrl}${API_ENDPOINTS.cart.list}`);
  }

  addItem(productId: number, quantity = 1): Observable<unknown> {
    return this.http.post(`${this.baseUrl}${API_ENDPOINTS.cart.add}`, {
      product_id: productId,
      quantity,
    });
  }

  updateItem(id: number, quantity: number): Observable<unknown> {
    return this.http.patch(`${this.baseUrl}${API_ENDPOINTS.cart.itemDetail(id)}`, { quantity });
  }

  removeItem(id: number): Observable<void> {
    return this.http.delete<void>(`${this.baseUrl}${API_ENDPOINTS.cart.itemDetail(id)}`);
  }

  clearCart(): Observable<{ detail: string }> {
    return this.http.post<{ detail: string }>(`${this.baseUrl}${API_ENDPOINTS.cart.clear}`, {});
  }

  listAdminCarts(params: ListQueryParams = {}): Observable<PaginatedResponse<Cart>> {
    return this.http.get<PaginatedResponse<Cart>>(
      `${this.baseUrl}${API_ENDPOINTS.cart.adminList}${buildQueryString(params)}`,
    );
  }
}
