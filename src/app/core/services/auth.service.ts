import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { tap } from 'rxjs/operators';
import { ApiHttpService } from './api-http.service';
import {
  AuthResponse,
  LoginRequest,
  RegisterRequest,
  LogoutRequest,
  RefreshTokenRequest,
  UserSummaryDto
} from '../models/auth.models';
import { TokenStorageService } from './token-storage.service';
import { DevicePlatform, DeviceType } from '../models/enums.models';
import { Device } from '@capacitor/device';
import { Capacitor } from '@capacitor/core';

/**
 * Device info for auto-registration during login
 */
export interface DeviceInfo {
  deviceId: string;
  deviceType: DeviceType;
  platform: DevicePlatform;
  appVersion?: string;
  pushToken?: string;
}

@Injectable({
  providedIn: 'root'
})
export class AuthService {

  private readonly basePath = '/auth';

  constructor(
    private api: ApiHttpService,
    private tokenStorage: TokenStorageService
  ) {}

  // ============================================================================
  // Authentication Methods
  // ============================================================================

  /**
   * Login with email/username and password
   * Optionally includes device info for auto-registration
   * POST /api/v1/auth/login
   */
  login(request: LoginRequest): Observable<AuthResponse> {
    return this.api.post<AuthResponse>(`${this.basePath}/login`, request)
      .pipe(
        tap(res => this.handleAuthSuccess(res))
      );
  }

  /**
   * Login with automatic device info collection
   * Collects device info from Capacitor and includes it in login request
   */
  async loginWithDeviceInfo(
    emailOrUsername: string,
    password: string,
    pushToken?: string
  ): Promise<Observable<AuthResponse>> {
    const deviceInfo = await this.collectDeviceInfo(pushToken);
    const request: LoginRequest = {
      emailOrUsername,
      password,
      ...deviceInfo
    };
    return this.login(request);
  }

  /**
   * Register a new user
   * POST /api/v1/auth/register
   */
  register(request: RegisterRequest): Observable<AuthResponse> {
    return this.api.post<AuthResponse>(`${this.basePath}/register`, request)
      .pipe(
        tap(res => this.handleAuthSuccess(res))
      );
  }

  /**
   * Refresh access token using refresh token
   * POST /api/v1/auth/refresh
   */
  refresh(request: RefreshTokenRequest): Observable<AuthResponse> {
    return this.api.post<AuthResponse>(`${this.basePath}/refresh`, request)
      .pipe(
        tap(res => this.handleAuthSuccess(res))
      );
  }

  /**
   * Refresh using stored refresh token
   */
  refreshCurrentSession(): Observable<AuthResponse> | null {
    const refreshToken = this.tokenStorage.getRefreshToken();
    if (!refreshToken) {
      return null;
    }
    return this.refresh({ refreshToken });
  }

  /**
   * Logout current user
   * POST /api/v1/auth/logout
   */
  logout(): Observable<void> {
    const refreshToken = this.tokenStorage.getRefreshToken();
    const body: LogoutRequest = { refreshToken: refreshToken ?? '' };

    return this.api.post<void>(`${this.basePath}/logout`, body)
      .pipe(
        tap(() => this.tokenStorage.clearAll())
      );
  }

  /**
   * Get current authenticated user info
   * GET /api/v1/auth/me
   */
  me(): Observable<UserSummaryDto> {
    return this.api.get<UserSummaryDto>(`${this.basePath}/me`)
      .pipe(
        tap(user => this.tokenStorage.setUser(user))
      );
  }

  // ============================================================================
  // Helper Methods
  // ============================================================================

  /**
   * Check if user is currently authenticated
   */
  isAuthenticated(): boolean {
    return this.tokenStorage.isAuthenticated();
  }

  /**
   * Get current user from storage (without API call)
   */
  getCurrentUser(): UserSummaryDto | null {
    return this.tokenStorage.getUser();
  }

  /**
   * Handle successful authentication response
   */
  private handleAuthSuccess(res: AuthResponse): void {
    this.tokenStorage.setTokens(res.accessToken, res.refreshToken);
    this.tokenStorage.setUser(res.user);
  }

  /**
   * Collect device info using Capacitor
   */
  private async collectDeviceInfo(pushToken?: string): Promise<DeviceInfo> {
    let deviceId = '';
    let deviceType: DeviceType = 'OTHER';
    let platform: DevicePlatform = 'OTHER';

    try {
      const idInfo = await Device.getId();
      deviceId = idInfo.identifier;
    } catch {
      // Fallback: generate UUID for web
      deviceId = this.generateUuid();
    }

    const platformStr = Capacitor.getPlatform();
    platform = platformStr === 'android' ? 'ANDROID' :
               platformStr === 'ios' ? 'IOS' : 'OTHER';

    // Assume phone for mobile platforms
    deviceType = (platform === 'ANDROID' || platform === 'IOS') ? 'PHONE' : 'OTHER';

    return {
      deviceId,
      deviceType,
      platform,
      appVersion: '', // TODO: Get from app config
      pushToken
    };
  }

  /**
   * Generate UUID for web platform fallback
   */
  private generateUuid(): string {
    return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, c => {
      const r = (crypto.getRandomValues(new Uint8Array(1))[0] & 0x0f) >> 0;
      const v = c === 'x' ? r : (r & 0x3 | 0x8);
      return v.toString(16);
    });
  }
}
