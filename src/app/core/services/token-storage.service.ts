import { Injectable } from '@angular/core';
import { UserSummaryDto } from '../models/auth.models';

const ACCESS_TOKEN_KEY = 'shareme_access_token';
const REFRESH_TOKEN_KEY = 'shareme_refresh_token';
const USER_KEY = 'shareme_user';

@Injectable({
  providedIn: 'root'
})
export class TokenStorageService {

  setTokens(accessToken: string, refreshToken: string): void {
    localStorage.setItem(ACCESS_TOKEN_KEY, accessToken);
    localStorage.setItem(REFRESH_TOKEN_KEY, refreshToken);
  }

  getAccessToken(): string | null {
    return localStorage.getItem(ACCESS_TOKEN_KEY);
  }

  getRefreshToken(): string | null {
    return localStorage.getItem(REFRESH_TOKEN_KEY);
  }

  clearTokens(): void {
    localStorage.removeItem(ACCESS_TOKEN_KEY);
    localStorage.removeItem(REFRESH_TOKEN_KEY);
  }

  setUser(user: UserSummaryDto): void {
    localStorage.setItem(USER_KEY, JSON.stringify(user));
  }

  getUser(): UserSummaryDto | null {
    const raw = localStorage.getItem(USER_KEY);
    if (!raw) return null;
    try {
      return JSON.parse(raw) as UserSummaryDto;
    } catch {
      return null;
    }
  }

  clearUser(): void {
    localStorage.removeItem(USER_KEY);
  }

  clearAll(): void {
    this.clearTokens();
    this.clearUser();
  }

  isAuthenticated(): boolean {
    return !!this.getAccessToken();
  }
}
