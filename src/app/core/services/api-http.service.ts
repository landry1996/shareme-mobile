import { Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { environment } from '../../../environments/environment';
import { Observable } from 'rxjs';

@Injectable({
  providedIn: 'root'
})
export class ApiHttpService {

  private readonly baseUrl = environment.apiBaseUrl;

  constructor(private http: HttpClient) {}

  /**
   * Get the base URL for direct URL construction (e.g., download URLs)
   */
  getBaseUrl(): string {
    return this.baseUrl;
  }

  private buildUrl(path: string): string {
    if (path.startsWith('http')) {
      return path;
    }
    return `${this.baseUrl}${path.startsWith('/') ? path : '/' + path}`;
  }

  get<T>(path: string, params?: Record<string, any>): Observable<T> {
    return this.http.get<T>(this.buildUrl(path), {
      params: this.toHttpParams(params)
    });
  }

  post<T>(path: string, body?: any, params?: Record<string, any>): Observable<T> {
    return this.http.post<T>(this.buildUrl(path), body, {
      params: this.toHttpParams(params)
    });
  }

  patch<T>(path: string, body?: any, params?: Record<string, any>): Observable<T> {
    return this.http.patch<T>(this.buildUrl(path), body, {
      params: this.toHttpParams(params)
    });
  }

  delete<T>(path: string, params?: Record<string, any>): Observable<T> {
    return this.http.delete<T>(this.buildUrl(path), {
      params: this.toHttpParams(params)
    });
  }

  private toHttpParams(params?: Record<string, any>): HttpParams | undefined {
    if (!params) return undefined;

    let httpParams = new HttpParams();
    Object.entries(params).forEach(([key, value]) => {
      if (value !== null && value !== undefined) {
        httpParams = httpParams.set(key, String(value));
      }
    });
    return httpParams;
  }
}
