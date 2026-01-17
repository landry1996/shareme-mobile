// src/app/core/models/audit.models.ts

import { DevicePlatform, DeviceType } from './enums.models';

export interface MatchEventDto {
  id: string;
  ownerUserId: string;
  shareTokenId: string;
  latitude?: number;
  longitude?: number;
  matchedAt: string;
  locationLabel?: string;
}

export interface RomanticMatchGroupDto {
  shareTokenId: string;
  profileName: string;
  tokenType: string;
  firstMatchAt: string;
  lastMatchAt: string;
  totalMatches: number;
  events: MatchEventDto[];
}

export interface ScanDeviceStatsDto {
  scannerDeviceId: string;
  scannerDeviceType: DeviceType;
  scannerPlatform: DevicePlatform;
  lastAppVersion?: string;
  totalScans: number;
  firstScanAt: string;
  lastScanAt: string;
}

export interface ScanEventDto {
  id: string;
  ownerUserId: string;
  shareTokenId: string;
  scannerUserId?: string;
  scannerDeviceId?: string;
  scannerDeviceType?: DeviceType;
  scannerPlatform?: DevicePlatform;
  scannerAppVersion?: string;
  scannerLanguage?: string;
  latitude?: number;
  longitude?: number;
  scannedAt: string;
}

export interface AuditDashboardDto {
  recentScans: ScanEventDto[];
  recentMatches: MatchEventDto[];
  deviceStats: ScanDeviceStatsDto[];
}
