// src/app/core/models/share.models.ts

import {
  ShareTokenType,
  QrCodeFormat,
  ErrorCorrectionLevel,
  DeviceType,
  DevicePlatform
} from './enums.models';

// ============================================================================
// Share Token Models
// ============================================================================

/**
 * Request to create a new share token
 */
export interface ShareTokenCreateRequest {
  profileId: string;
  type: ShareTokenType;
  expiresAt: string;           // ISO string (required, must be in future)
  maxUses?: number;
  autoDeleteOnUse?: boolean;
  oneTimeView?: boolean;
  autoDeleteAt?: string;       // ISO string
  forcedLanguage?: string;
  aliasPhoneNumber?: string;
}

/**
 * Response from share token creation (matches backend exactly)
 * Note: Backend returns tokenId as 'id' in response
 */
export interface ShareTokenResponse {
  id: string;                  // Token UUID (tokenId)
  token: string;               // The actual token string
  expiresAt: string;           // ISO date string
  maxUses?: number | null;
  usedCount: number;
}

/**
 * Extended token with profileId for local display purposes
 * Used in the mobile app to track which profile a token was created for
 */
export interface ShareTokenWithProfile extends ShareTokenResponse {
  profileId: string;           // Added locally, not from backend
}

/**
 * Request to create a match event (for RENCONTRE tokens)
 */
export interface MatchCreateRequest {
  latitude?: number;
  longitude?: number;
  locationLabel?: string;
  scannerUserId?: string;
}

// ============================================================================
// QR Code Models
// ============================================================================

/**
 * Request for custom QR code generation (POST endpoint)
 */
export interface QrCodeGenerateRequest {
  format?: QrCodeFormat;              // PNG or SVG, default: PNG
  size?: number;                       // 100-2000 pixels, default: 300
  foregroundColor?: string;            // Hex color #RRGGBB, default: #000000
  backgroundColor?: string;            // Hex color #RRGGBB, default: #FFFFFF
  margin?: number;                     // 0-10 QR modules, default: 2
  errorCorrection?: ErrorCorrectionLevel;  // L, M, Q, H, default: M
  includeLogoUrl?: string;             // Logo URL (PRO only)
}

/**
 * Response from QR code generation
 */
export interface QrCodeResponse {
  tokenId: string;
  token: string;
  format: QrCodeFormat;
  imageData: string;           // Base64 for PNG, raw SVG for SVG
  contentType: string;         // image/png or image/svg+xml
  expiresAt: string;           // ISO date string
  scanUrl: string;             // Full URL for scanning (e.g., https://shareme.app/s/{token})
  signature: string;           // HMAC signature for validation
  createdAt: string;           // ISO date string
}

// ============================================================================
// Scan Tracking Models
// ============================================================================

/**
 * Request for tracking QR code scans with full device info
 */
export interface ScanRequest {
  signature?: string;              // HMAC signature for validation
  deviceId?: string;               // max 128 chars
  deviceType?: DeviceType;
  platform?: DevicePlatform;
  appVersion?: string;             // max 60 chars
  language?: string;               // max 10 chars, format: fr or en-US
  latitude?: number;
  longitude?: number;
  userAgent?: string;              // max 512 chars
  ipAddress?: string;              // Will be extracted server-side if not provided
  deviceFingerprint?: string;      // max 128 chars, for anti-fraud
  timezone?: string;               // max 64 chars
  screenResolution?: string;       // Format: 1920x1080
}

/**
 * Result of scan validation
 */
export interface ScanValidationResult {
  valid: boolean;
  signatureVerified: boolean;
  suspicious: boolean;
  blocked: boolean;
  warnings: string[];
  blockReason?: string;
  scanId?: string;
}
