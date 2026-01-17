import { Injectable } from '@angular/core';
import { Observable, BehaviorSubject } from 'rxjs';
import { tap, map } from 'rxjs/operators';
import { ApiHttpService } from './api-http.service';
import { TokenStorageService } from './token-storage.service';
import {
  MatchCreateRequest,
  ShareTokenCreateRequest,
  ShareTokenResponse,
  ShareTokenWithProfile,
  QrCodeGenerateRequest,
  QrCodeResponse,
  ScanRequest,
  ScanValidationResult
} from '../models/share.models';
import { PublicContactProfileDto } from '../models/profile.models';
import { QrCodeFormat } from '../models/enums.models';

@Injectable({
  providedIn: 'root'
})
export class ShareService {

  private readonly basePath = '/share';

  // Liste locale des derniers tokens créés (pour l'écran /tabs/share)
  // Uses ShareTokenWithProfile to include profileId for display purposes
  private readonly _recentTokens$ = new BehaviorSubject<ShareTokenWithProfile[]>([]);
  readonly recentTokens$ = this._recentTokens$.asObservable();

  constructor(
    private api: ApiHttpService,
    private tokenStorage: TokenStorageService
  ) {}

  private getCurrentUserId(): string {
    const user = this.tokenStorage.getUser();
    if (!user) {
      throw new Error('No authenticated user in token storage');
    }
    return user.id;
  }

  // ============================================================================
  // Token Management
  // ============================================================================

  /**
   * Create a new share token
   * POST /api/v1/share/users/{userId}/tokens
   * Returns ShareTokenWithProfile (adds profileId for local tracking)
   */
  createShareToken(request: ShareTokenCreateRequest): Observable<ShareTokenWithProfile> {
    const userId = this.getCurrentUserId();
    return this.api.post<ShareTokenResponse>(`${this.basePath}/users/${userId}/tokens`, request)
      .pipe(
        map(res => {
          // Add profileId from request for local display purposes
          const tokenWithProfile: ShareTokenWithProfile = {
            ...res,
            profileId: request.profileId
          };
          // Maintain local list (max 10) for ShareHome screen
          const current = this._recentTokens$.value;
          const updated = [tokenWithProfile, ...current].slice(0, 10);
          this._recentTokens$.next(updated);
          return tokenWithProfile;
        })
      );
  }

  /**
   * Quick helper to create a standard 7-day token for a profile
   */
  createTokenForProfile(profileId: string): Observable<ShareTokenWithProfile> {
    const expires = new Date();
    expires.setDate(expires.getDate() + 7);

    const body: ShareTokenCreateRequest = {
      profileId,
      type: 'STANDARD',
      expiresAt: expires.toISOString()
    };

    return this.createShareToken(body);
  }

  /**
   * Revoke a share token
   * POST /api/v1/share/users/{userId}/tokens/{token}/revoke
   */
  revokeToken(token: string): Observable<void> {
    const userId = this.getCurrentUserId();
    return this.api.post<void>(`${this.basePath}/users/${userId}/tokens/${token}/revoke`, {})
      .pipe(
        tap(() => {
          const current = this._recentTokens$.value.filter(t => t.token !== token);
          this._recentTokens$.next(current);
        })
      );
  }

  // ============================================================================
  // QR Code Generation
  // ============================================================================

  /**
   * Get QR code with default options
   * GET /api/v1/share/users/{userId}/tokens/{tokenId}/qr
   */
  getQrCode(
    tokenId: string,
    format: QrCodeFormat = 'PNG',
    size: number = 300
  ): Observable<QrCodeResponse> {
    const userId = this.getCurrentUserId();
    return this.api.get<QrCodeResponse>(
      `${this.basePath}/users/${userId}/tokens/${tokenId}/qr`,
      { format, size }
    );
  }

  /**
   * Generate QR code with custom options
   * POST /api/v1/share/users/{userId}/tokens/{tokenId}/qr
   */
  generateQrCode(
    tokenId: string,
    options: QrCodeGenerateRequest
  ): Observable<QrCodeResponse> {
    const userId = this.getCurrentUserId();
    return this.api.post<QrCodeResponse>(
      `${this.basePath}/users/${userId}/tokens/${tokenId}/qr`,
      options
    );
  }

  /**
   * Download QR code as binary file
   * GET /api/v1/share/users/{userId}/tokens/{tokenId}/qr/download
   * Note: Returns binary data, handle appropriately
   */
  getQrCodeDownloadUrl(
    tokenId: string,
    format: QrCodeFormat = 'PNG',
    size: number = 300
  ): string {
    const userId = this.getCurrentUserId();
    const baseUrl = this.api.getBaseUrl();
    return `${baseUrl}${this.basePath}/users/${userId}/tokens/${tokenId}/qr/download?format=${format}&size=${size}`;
  }

  // ============================================================================
  // Public Token Endpoints (No Auth Required)
  // ============================================================================

  /**
   * Resolve token to get public profile (public endpoint)
   * GET /api/v1/share/tokens/{token}/profile
   */
  resolveToken(token: string, lang?: string): Observable<PublicContactProfileDto> {
    return this.api.get<PublicContactProfileDto>(
      `${this.basePath}/tokens/${token}/profile`,
      lang ? { lang } : undefined
    );
  }

  /**
   * Scan a token with tracking information (public endpoint)
   * POST /api/v1/share/tokens/{token}/scan
   * Returns validation result and increments scan count
   */
  scanToken(token: string, request?: ScanRequest): Observable<ScanValidationResult> {
    return this.api.post<ScanValidationResult>(
      `${this.basePath}/tokens/${token}/scan`,
      request || {}
    );
  }

  /**
   * Verify token signature (public endpoint)
   * GET /api/v1/share/tokens/{token}/verify
   */
  verifyTokenSignature(token: string, signature: string): Observable<boolean> {
    return this.api.get<boolean>(
      `${this.basePath}/tokens/${token}/verify`,
      { signature }
    );
  }

  /**
   * Create match event for RENCONTRE tokens (public endpoint)
   * POST /api/v1/share/tokens/{token}/match
   */
  createMatchForToken(token: string, req: MatchCreateRequest): Observable<void> {
    return this.api.post<void>(`${this.basePath}/tokens/${token}/match`, req);
  }

  // ============================================================================
  // Local State Management
  // ============================================================================

  /**
   * Manually set recent tokens (e.g., after fetching from backend)
   */
  setRecentTokens(tokens: ShareTokenWithProfile[]): void {
    this._recentTokens$.next(tokens);
  }

  /**
   * Clear all recent tokens from local state
   */
  clearRecentTokens(): void {
    this._recentTokens$.next([]);
  }
}
