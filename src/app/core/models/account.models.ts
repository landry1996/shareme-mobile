// src/app/core/models/account.models.ts

import { AccountType } from './enums.models';

export interface AccountPlanDto {
  type: AccountType;
  displayName: string;
  description: string;

  maxProfiles: number;
  maxDevices: number;
  maxActiveTokens: number;

  dynamicQr: boolean;
  aliasPhone: boolean;
  ghostMode: boolean;
  autoDeleteQr: boolean;
  analyticsAccess: boolean;
  matchMemory: boolean;
  multiLanguageQr: boolean;
  customAvatar3D: boolean;
  exportToCrm: boolean;

  highlights: string[];
}

export interface ResourceUsageDto {
  current: number;
  maxAllowed: number | null;
  unlimited: boolean;
}

export interface AccountUsageDto {
  userId: string;
  accountType: AccountType;
  profiles: ResourceUsageDto;
  devices: ResourceUsageDto;
  shareTokens: ResourceUsageDto;
}

export interface UpgradeAccountRequest {
  targetType: AccountType;
}
