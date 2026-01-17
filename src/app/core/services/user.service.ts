// src/app/core/services/user.service.ts

import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { ApiHttpService } from './api-http.service';
import { UserDto, UserUpdateRequest } from '../models/user.models';
import { AccountType } from '../models/enums.models';
import { AccountUsageDto } from '../models/account.models';
import { TokenStorageService } from './token-storage.service';

@Injectable({
  providedIn: 'root'
})
export class UserService {

  private readonly basePath = '/users';
  private readonly accountBasePath = '/account';

  constructor(
    private api: ApiHttpService,
    private tokenStorage: TokenStorageService
  ) {}

  getCurrentUserId(): string | null {
    const user = this.tokenStorage.getUser();
    return user?.id ?? null;
  }

  getCurrentUser(): Observable<UserDto> {
    const id = this.getCurrentUserId();
    if (!id) {
      throw new Error('No authenticated user');
    }
    return this.getUserById(id);
  }

  getUserById(id: string): Observable<UserDto> {
    return this.api.get<UserDto>(`${this.basePath}/${id}`);
  }

  updateUser(id: string, req: UserUpdateRequest): Observable<UserDto> {
    return this.api.patch<UserDto>(`${this.basePath}/${id}`, req);
  }

  updateCurrentUser(req: UserUpdateRequest): Observable<UserDto> {
    const id = this.getCurrentUserId();
    if (!id) {
      throw new Error('No authenticated user');
    }
    return this.updateUser(id, req);
  }

  upgradeAccount(id: string, targetType: AccountType): Observable<UserDto> {
    return this.api.post<UserDto>(`${this.basePath}/${id}/upgrade`, {
      targetType
    });
  }

  upgradeCurrentAccount(targetType: AccountType): Observable<UserDto> {
    const id = this.getCurrentUserId();
    if (!id) {
      throw new Error('No authenticated user');
    }
    return this.upgradeAccount(id, targetType);
  }

  getAccountUsageForCurrentUser(): Observable<AccountUsageDto> {
    const id = this.getCurrentUserId();
    if (!id) {
      throw new Error('No authenticated user');
    }
    return this.api.get<AccountUsageDto>(`${this.accountBasePath}/${id}/usage`);
  }
}
