# ShareMe Mobile - API Synchronization Documentation

This document tracks the synchronization status between the ShareMe Mobile app and the ShareMe Backend API.

**Last Updated:** January 2026
**Backend Version:** Spring Boot 4.0.0
**Mobile Version:** Ionic 8 + Angular 20

---

## API Base Configuration

| Setting | Value |
|---------|-------|
| Base URL (Dev) | `http://localhost:8081/api/v1` |
| Content-Type | `application/json` |
| Authentication | Bearer JWT Token |

---

## Endpoint Coverage

### 1. Authentication (`/api/v1/auth`)

| Endpoint | Method | Mobile Service | Status |
|----------|--------|----------------|--------|
| `/auth/register` | POST | `AuthService.register()` | Synced |
| `/auth/login` | POST | `AuthService.login()` | Synced |
| `/auth/refresh` | POST | `AuthService.refresh()` | Synced |
| `/auth/logout` | POST | `AuthService.logout()` | Synced |
| `/auth/me` | GET | `AuthService.me()` | Synced |

**Notes:**
- `LoginRequest` now supports optional device info fields for auto-registration
- `AuthResponse.expiresInSeconds` (not `expiresIn`)

### 2. Users (`/api/v1/users`)

| Endpoint | Method | Mobile Service | Status |
|----------|--------|----------------|--------|
| `/users/{id}` | GET | `UserService.getUserById()` | Synced |
| `/users/{id}` | PATCH | `UserService.updateUser()` | Synced |
| `/users/{id}/upgrade` | POST | `UserService.upgradeAccount()` | Synced |

### 3. Account (`/api/v1/account`)

| Endpoint | Method | Mobile Service | Status |
|----------|--------|----------------|--------|
| `/account/{userId}/usage` | GET | `AccountService.getUsageForCurrentUser()` | Synced |
| `/account/plans` | GET | `AccountService.getAllPlans()` | Synced |
| `/account/plans/{type}` | GET | `AccountService.getPlan()` | Synced |

### 4. Devices (`/api/v1/devices`)

| Endpoint | Method | Mobile Service | Status |
|----------|--------|----------------|--------|
| `/devices/users/{userId}/register` | POST | `DeviceService.ensureCurrentDeviceRegistered()` | Synced |
| `/devices/users/{userId}` | GET | `DeviceService.getDevicesForCurrentUser()` | Synced |
| `/devices/users/{userId}/{deviceId}/deactivate` | POST | `DeviceService.deactivateDevice()` | Synced |
| `/devices/users/{userId}/{deviceId}` | PATCH | `DeviceService.updateCapabilities()` | Synced |

### 5. Contact Profiles (`/api/v1/contact-profiles`)

| Endpoint | Method | Mobile Service | Status |
|----------|--------|----------------|--------|
| `/contact-profiles/users/{userId}` | POST | `ProfileService.createProfile()` | Synced |
| `/contact-profiles/users/{userId}` | GET | `ProfileService.getProfilesForCurrentUser()` | Synced |
| `/contact-profiles/users/{userId}/{profileId}` | GET | `ProfileService.getProfile()` | Synced |
| `/contact-profiles/users/{userId}/{profileId}` | PATCH | `ProfileService.updateProfile()` | Synced |
| `/contact-profiles/users/{userId}/{profileId}/default` | POST | `ProfileService.setDefaultProfile()` | Synced |

### 6. Share & QR Code (`/api/v1/share`)

| Endpoint | Method | Mobile Service | Status |
|----------|--------|----------------|--------|
| `/share/users/{userId}/tokens` | POST | `ShareService.createShareToken()` | Synced |
| `/share/users/{userId}/tokens/{token}/revoke` | POST | `ShareService.revokeToken()` | Synced |
| `/share/users/{userId}/tokens/{tokenId}/qr` | GET | `ShareService.getQrCode()` | **NEW** |
| `/share/users/{userId}/tokens/{tokenId}/qr` | POST | `ShareService.generateQrCode()` | **NEW** |
| `/share/users/{userId}/tokens/{tokenId}/qr/download` | GET | `ShareService.getQrCodeDownloadUrl()` | **NEW** |
| `/share/tokens/{token}/profile` | GET | `ShareService.resolveToken()` | Synced |
| `/share/tokens/{token}/scan` | POST | `ShareService.scanToken()` | **NEW** |
| `/share/tokens/{token}/match` | POST | `ShareService.createMatchForToken()` | Synced |
| `/share/tokens/{token}/verify` | GET | `ShareService.verifyTokenSignature()` | **NEW** |

### 7. Audit (`/api/v1/audit`)

| Endpoint | Method | Mobile Service | Status |
|----------|--------|----------------|--------|
| `/audit/{userId}/dashboard` | GET | `AuditService.getDashboard()` | Synced |
| `/audit/users/{userId}/scans` | GET | `AuditService.getScanHistory()` | Synced |
| `/audit/users/{userId}/matches` | GET | `AuditService.getMatches()` | Synced |
| `/audit/users/{userId}/matches/romantic` | GET | `AuditService.getRomanticMatches()` | Synced |
| `/audit/users/{userId}/scans/devices` | GET | `AuditService.getScanStatsByDevice()` | Synced |

---

## Model Synchronization

### Updated Models (January 2026)

#### `auth.models.ts`
- `AuthResponse.expiresInSeconds` - Changed from `expiresIn` to match backend
- `LoginRequest` - Added optional device fields: `deviceId`, `deviceType`, `platform`, `appVersion`, `pushToken`

#### `share.models.ts`
- `ShareTokenResponse` - Removed `profileId` (not in backend response)
- Added `QrCodeGenerateRequest` - Custom QR code generation options
- Added `QrCodeResponse` - QR code generation response with signature
- Added `ScanRequest` - Scan tracking with device info
- Added `ScanValidationResult` - Scan validation response

#### `enums.models.ts`
- Added `QrCodeFormat` - 'PNG' | 'SVG'
- Added `ErrorCorrectionLevel` - 'L' | 'M' | 'Q' | 'H'

---

## Service Enhancements

### AuthService
- Added `loginWithDeviceInfo()` - Async login with automatic device info collection
- Added `refreshCurrentSession()` - Refresh using stored token
- Added `isAuthenticated()` - Check authentication status
- Added `getCurrentUser()` - Get user from storage without API call

### ShareService
- Added `getQrCode()` - Get QR code with default options
- Added `generateQrCode()` - Generate QR with custom options
- Added `getQrCodeDownloadUrl()` - Get direct download URL for QR
- Added `scanToken()` - Scan with tracking information
- Added `verifyTokenSignature()` - Verify HMAC signature
- Added `clearRecentTokens()` - Clear local token cache

### ApiHttpService
- Added `getBaseUrl()` - Expose base URL for direct URL construction

---

## Data Type Mappings

| Backend (Java) | Mobile (TypeScript) |
|----------------|---------------------|
| `UUID` | `string` |
| `LocalDateTime` | `string` (ISO format) |
| `Long` | `number` |
| `Integer` | `number` |
| `Boolean` | `boolean` |
| `enum` | Union types (`'A' \| 'B'`) |

---

## Authentication Flow

1. **Login/Register** - Returns `AuthResponse` with access & refresh tokens
2. **Token Storage** - Tokens stored in localStorage via `TokenStorageService`
3. **API Calls** - `AuthInterceptor` automatically injects Bearer token
4. **Token Refresh** - Use `AuthService.refresh()` when access token expires
5. **Logout** - Clears all tokens and user data

---

## Error Handling

All API errors follow the standard format:

```typescript
interface ApiErrorResponse {
  timestamp: string;
  status: number;
  message: string;
  errors: string[];
}
```

Common HTTP status codes:
- `400` - Bad Request (validation errors)
- `401` - Unauthorized (invalid/expired token)
- `403` - Forbidden (insufficient permissions)
- `404` - Not Found (resource doesn't exist)
- `409` - Conflict (duplicate resource)
- `429` - Too Many Requests (rate limited)
- `500` - Internal Server Error

---

## Migration Notes

### From Previous Version

1. Update all usages of `AuthResponse.expiresIn` to `AuthResponse.expiresInSeconds`
2. Remove any usage of `ShareTokenResponse.profileId` - field no longer exists
3. Use new QR code methods instead of constructing URLs manually
4. Use `scanToken()` for tracked scans instead of just `resolveToken()`

---

## Files Modified

| File | Changes |
|------|---------|
| `src/app/core/models/auth.models.ts` | Fixed `expiresInSeconds`, added device fields to `LoginRequest` |
| `src/app/core/models/share.models.ts` | Added QR code and scan models |
| `src/app/core/models/enums.models.ts` | Added `QrCodeFormat`, `ErrorCorrectionLevel` |
| `src/app/core/services/auth.service.ts` | Enhanced with device info support |
| `src/app/core/services/share.service.ts` | Added QR code and scan methods |
| `src/app/core/services/api-http.service.ts` | Added `getBaseUrl()` method |
