import { AccountType, DevicePlatform, DeviceType } from './enums.models';
import { Role } from './enums.models';
import { AccountPlanDto, AccountUsageDto } from './account.models';

/**
 * Response from authentication endpoints (login, register, refresh)
 */
export interface AuthResponse {
  accessToken: string;
  refreshToken: string;
  tokenType: string;           // "Bearer"
  expiresInSeconds: number;    // Token validity in seconds
  user: UserSummaryDto;
  plan: AccountPlanDto;
  usage: AccountUsageDto;
}

/**
 * Summary of user info returned in auth responses
 */
export interface UserSummaryDto {
  id: string;
  email: string;
  username: string | null;
  firstName: string | null;
  lastName: string | null;
  accountType: AccountType;
  avatarUrl: string | null;
}

/**
 * Login request with optional device information for auto-registration
 */
export interface LoginRequest {
  emailOrUsername: string;
  password: string;
  // Optional device info for auto-registration on login
  deviceId?: string;
  deviceType?: DeviceType;
  platform?: DevicePlatform;
  appVersion?: string;
  pushToken?: string;
}

/**
 * Registration request
 */
export interface RegisterRequest {
  email: string;
  password: string;
  username?: string;
  firstName?: string;
  lastName?: string;
  requestedAccountType?: AccountType;
  preferredLanguage?: string;
}

/**
 * Refresh token request
 */
export interface RefreshTokenRequest {
  refreshToken: string;
}

/**
 * Logout request
 */
export interface LogoutRequest {
  refreshToken: string;
}
