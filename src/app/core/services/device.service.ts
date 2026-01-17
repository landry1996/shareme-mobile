import { Injectable } from '@angular/core';
import { Observable, of } from 'rxjs';
import { ApiHttpService } from './api-http.service';
import {
  DeviceDto,
  DeviceRegisterRequest,
  DeviceUpdateCapabilitiesRequest
} from '../models/device.models';
import { TokenStorageService } from './token-storage.service';
import { DevicePlatform, DeviceType } from '../models/enums.models';

import { Device } from '@capacitor/device';
import { Capacitor } from '@capacitor/core';

const LOCAL_DEVICE_ID_KEY = 'shareme_device_id_v1';

@Injectable({
  providedIn: 'root'
})
export class DeviceService {

  private readonly basePath = '/devices';

  constructor(
    private api: ApiHttpService,
    private tokenStorage: TokenStorageService
  ) {}

  // =======================
  // Helpers UserId
  // =======================

  private getCurrentUserId(): string {
    const user = this.tokenStorage.getUser();
    if (!user) {
      throw new Error('No authenticated user in token storage');
    }
    return user.id;
  }

  // =======================
  // API CRUD devices
  // =======================

  getDevicesForCurrentUser(): Observable<DeviceDto[]> {
    const userId = this.getCurrentUserId();
    return this.api.get<DeviceDto[]>(`${this.basePath}/users/${userId}`);
  }

  deactivateDevice(deviceId: string): Observable<void> {
    const userId = this.getCurrentUserId();
    return this.api.post<void>(`${this.basePath}/users/${userId}/${deviceId}/deactivate`, {});
  }

  updateDeviceLabel(deviceId: string, label: string): Observable<DeviceDto> {
    const userId = this.getCurrentUserId();
    const payload: DeviceUpdateCapabilitiesRequest = {
      label
    };
    return this.api.patch<DeviceDto>(`${this.basePath}/users/${userId}/${deviceId}`, payload);
  }

  updateCapabilities(deviceId: string, payload: DeviceUpdateCapabilitiesRequest): Observable<DeviceDto> {
    const userId = this.getCurrentUserId();
    return this.api.patch<DeviceDto>(`${this.basePath}/users/${userId}/${deviceId}`, payload);
  }

  // =======================
  // Enregistrement auto device courant
  // =======================

  /**
   * Appelé au lancement de l’app (par exemple dans TabsPage ngOnInit)
   * → crée ou met à jour l’appareil courant côté backend.
   */
  async ensureCurrentDeviceRegistered(): Promise<void> {
    // Si pas connecté → ne rien faire
    const user = this.tokenStorage.getUser();
    if (!user) {
      return;
    }

    try {
      const deviceId = await this.getOrCreateLocalDeviceId();
      const request = await this.buildRegisterRequest(deviceId);
      const userId = user.id;

      // Appel backend : POST /devices/users/{userId}/register
      this.api.post<DeviceDto>(`${this.basePath}/users/${userId}/register`, request)
        .subscribe({
          next: (res) => {
            // Optionnel :  peux stocker label ou autre si besoin
            console.log('Device registered/updated:', res);
          },
          error: (err) => {
            console.warn('Error registering device:', err);
          }
        });

    } catch (err) {
      console.warn('Error in ensureCurrentDeviceRegistered:', err);
    }
  }

  /**
   * Garde un identifiant stable dans localStorage.
   * Sur mobile natif, Device.getId() renvoie déjà un identifiant stable,
   * mais sur web, on en crée un au besoin.
   */
  private async getOrCreateLocalDeviceId(): Promise<string> {
    const stored = localStorage.getItem(LOCAL_DEVICE_ID_KEY);
    if (stored) {
      return stored;
    }

    let identifier = '';

    try {
      const idInfo = await Device.getId();
      identifier = idInfo.identifier;
    } catch {
      // Fallback web / erreur plugin : générer un UUID simple
      identifier = this.generateUuid();
    }

    localStorage.setItem(LOCAL_DEVICE_ID_KEY, identifier);
    return identifier;
  }

  private async buildRegisterRequest(deviceId: string): Promise<DeviceRegisterRequest> {
    const info = await Device.getInfo().catch(() => null);

    const platformStr = Capacitor.getPlatform(); // 'ios' | 'android' | 'web'

    const platform: DevicePlatform =
      platformStr === 'android' ? 'ANDROID' :
        platformStr === 'ios' ? 'IOS' :
          'OTHER';

    // Pour l’instant on considère que c’est un téléphone.
    // raffiner avec les infos du Device plus tard.
    const deviceType: DeviceType =
      platform === 'ANDROID' || platform === 'IOS' ? 'PHONE' : 'OTHER';

    const model = info?.model || 'Unknown device';
    const osVersion = info?.osVersion || '';
    const appVersion = '';

    const request: DeviceRegisterRequest = {
      deviceId,
      deviceType,
      platform,
      model,
      osVersion,
      appVersion,
      supportsBluetooth: undefined,
      supportsNfc: undefined,
      supportsUwb: undefined,
      pushToken: undefined,
      label: undefined
    };

    return request;
  }

  private generateUuid(): string {
    // Simple UUID v4-like pour fallback web
    return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, c => {
      const r = (crypto.getRandomValues(new Uint8Array(1))[0] & 0x0f) >> 0;
      const v = c === 'x' ? r : (r & 0x3 | 0x8);
      return v.toString(16);
    });
  }
}
