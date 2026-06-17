import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable } from 'rxjs';
import {
  Category,
  CategoryFormData,
  ListQueryParams,
  PaginatedResponse,
  Product,
  ProductFormData,
} from '@core/models/catalog.models';
import { buildQueryString } from '@core/utils/api-query';
import { API_BASE_URL, API_ENDPOINTS } from './api.config';

@Injectable({ providedIn: 'root' })
export class ProductsApiService {
  private readonly http = inject(HttpClient);
  private readonly baseUrl = API_BASE_URL;

  listProducts(params: ListQueryParams = {}): Observable<PaginatedResponse<Product>> {
    return this.http.get<PaginatedResponse<Product>>(
      `${this.baseUrl}${API_ENDPOINTS.products.list}${buildQueryString(params)}`,
    );
  }

  getProduct(id: number): Observable<Product> {
    return this.http.get<Product>(`${this.baseUrl}${API_ENDPOINTS.products.detail(id)}`);
  }

  createProduct(data: ProductFormData): Observable<Product> {
    return this.http.post<Product>(`${this.baseUrl}${API_ENDPOINTS.products.list}`, data);
  }

  updateProduct(id: number, data: Partial<ProductFormData>): Observable<Product> {
    return this.http.patch<Product>(`${this.baseUrl}${API_ENDPOINTS.products.detail(id)}`, data);
  }

  deleteProduct(id: number): Observable<void> {
    return this.http.delete<void>(`${this.baseUrl}${API_ENDPOINTS.products.detail(id)}`);
  }

  listCategories(params: ListQueryParams = {}): Observable<PaginatedResponse<Category>> {
    return this.http.get<PaginatedResponse<Category>>(
      `${this.baseUrl}${API_ENDPOINTS.products.categories}${buildQueryString(params)}`,
    );
  }

  createCategory(data: FormData): Observable<Category> {
    return this.http.post<Category>(`${this.baseUrl}${API_ENDPOINTS.products.categories}`, data);
  }

  updateCategory(id: number, data: FormData): Observable<Category> {
    return this.http.patch<Category>(`${this.baseUrl}${API_ENDPOINTS.products.categoryDetail(id)}`, data);
  }

  deleteCategory(id: number): Observable<void> {
    return this.http.delete<void>(`${this.baseUrl}${API_ENDPOINTS.products.categoryDetail(id)}`);
  }
}
