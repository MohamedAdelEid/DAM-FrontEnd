import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable } from 'rxjs';
import { Banner, LandingPageData, ListQueryParams, PaginatedResponse } from '@core/models/catalog.models';
import { buildQueryString } from '@core/utils/api-query';
import { API_BASE_URL, API_ENDPOINTS } from './api.config';

@Injectable({ providedIn: 'root' })
export class ContentApiService {
  private readonly http = inject(HttpClient);
  private readonly baseUrl = API_BASE_URL;

  getLanding(): Observable<LandingPageData> {
    return this.http.get<LandingPageData>(`${this.baseUrl}${API_ENDPOINTS.content.landing}`);
  }

  listBanners(params: ListQueryParams = {}): Observable<PaginatedResponse<Banner>> {
    return this.http.get<PaginatedResponse<Banner>>(
      `${this.baseUrl}${API_ENDPOINTS.content.banners}${buildQueryString(params)}`,
    );
  }

  createBanner(data: FormData): Observable<Banner> {
    return this.http.post<Banner>(`${this.baseUrl}${API_ENDPOINTS.content.banners}`, data);
  }

  updateBanner(id: number, data: FormData): Observable<Banner> {
    return this.http.patch<Banner>(`${this.baseUrl}${API_ENDPOINTS.content.bannerDetail(id)}`, data);
  }

  deleteBanner(id: number): Observable<void> {
    return this.http.delete<void>(`${this.baseUrl}${API_ENDPOINTS.content.bannerDetail(id)}`);
  }
}
