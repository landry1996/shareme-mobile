import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { ApiHttpService } from './api-http.service';
import { TokenStorageService } from './token-storage.service';
import {
  AuditDashboardDto,
  MatchEventDto,
  RomanticMatchGroupDto,
  ScanDeviceStatsDto,
  ScanEventDto
} from '../models/audit.models';

@Injectable({
  providedIn: 'root'
})
export class AuditService {

  private readonly basePath = '/audit';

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

  getDashboard(maxScans: number = 20, maxMatches: number = 10): Observable<AuditDashboardDto> {
    const userId = this.getCurrentUserId();
    return this.api.get<AuditDashboardDto>(
      `${this.basePath}/${userId}/dashboard`,
      { maxScans, maxMatches }
    );
  }

  getScanHistory(): Observable<ScanEventDto[]> {
    const userId = this.getCurrentUserId();
    return this.api.get<ScanEventDto[]>(`${this.basePath}/users/${userId}/scans`);
  }

  getMatches(): Observable<MatchEventDto[]> {
    const userId = this.getCurrentUserId();
    return this.api.get<MatchEventDto[]>(`${this.basePath}/users/${userId}/matches`);
  }

  getRomanticMatches(): Observable<RomanticMatchGroupDto[]> {
    const userId = this.getCurrentUserId();
    return this.api.get<RomanticMatchGroupDto[]>(`${this.basePath}/users/${userId}/matches/romantic`);
  }

  getScanStatsByDevice(): Observable<ScanDeviceStatsDto[]> {
    const userId = this.getCurrentUserId();
    return this.api.get<ScanDeviceStatsDto[]>(`${this.basePath}/users/${userId}/scans/devices`);
  }
}
