import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { ApiHttpService } from './api-http.service';
import {
  ContactProfileCreateRequest,
  ContactProfileDto,
  ContactProfileUpdateRequest
} from '../models/profile.models';
import { TokenStorageService } from './token-storage.service';

@Injectable({
  providedIn: 'root'
})
export class ProfileService {

  private readonly basePath = '/contact-profiles';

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

  getProfilesForCurrentUser(): Observable<ContactProfileDto[]> {
    const userId = this.getCurrentUserId();
    return this.api.get<ContactProfileDto[]>(`${this.basePath}/users/${userId}`);
  }

  createProfile(request: ContactProfileCreateRequest): Observable<ContactProfileDto> {
    const userId = this.getCurrentUserId();
    return this.api.post<ContactProfileDto>(`${this.basePath}/users/${userId}`, request);
  }

  getProfile(profileId: string): Observable<ContactProfileDto> {
    const userId = this.getCurrentUserId();
    return this.api.get<ContactProfileDto>(`${this.basePath}/users/${userId}/${profileId}`);
  }

  updateProfile(profileId: string, request: ContactProfileUpdateRequest): Observable<ContactProfileDto> {
    const userId = this.getCurrentUserId();
    return this.api.patch<ContactProfileDto>(`${this.basePath}/users/${userId}/${profileId}`, request);
  }

  setDefaultProfile(profileId: string): Observable<void> {
    const userId = this.getCurrentUserId();
    return this.api.post<void>(`${this.basePath}/users/${userId}/${profileId}/default`, {});
  }
}
