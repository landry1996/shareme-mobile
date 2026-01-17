// src/app/core/models/device.models.ts

import { DevicePlatform, DeviceType } from './enums.models';

export interface DeviceDto {
  id: string;
  userId: string;
  deviceId: string;
  deviceType: DeviceType;
  platform: DevicePlatform;
  model?: string;
  osVersion?: string;
  appVersion?: string;
  supportsBluetooth: boolean;
  supportsNfc: boolean;
  supportsUwb: boolean;
  pushToken?: string;
  active: boolean;
  label: string;
  createdAt: string;
  updatedAt: string;
  lastSeenAt?: string;
}

export interface DeviceRegisterRequest {
  deviceId: string;
  deviceType: DeviceType;
  platform: DevicePlatform;
  model?: string;
  osVersion?: string;
  appVersion?: string;
  supportsBluetooth?: boolean;
  supportsNfc?: boolean;
  supportsUwb?: boolean;
  pushToken?: string;
  label?: string;
}

export interface DeviceUpdateCapabilitiesRequest {
  supportsBluetooth?: boolean;
  supportsNfc?: boolean;
  supportsUwb?: boolean;
  pushToken?: string;
  appVersion?: string;
  label?: string;
}
