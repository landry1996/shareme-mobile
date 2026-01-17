import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { ApiHttpService } from './api-http.service';
import {
  AccountPlanDto,
  AccountUsageDto
} from '../models/account.models';
import { TokenStorageService } from './token-storage.service';
import { AccountType } from '../models/enums.models';

@Injectable({
  providedIn: 'root'
})
export class AccountService {

  private readonly accountBasePath = '/account';
  private readonly plansBasePath = '/account/plans';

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

  /**
   * GET /api/v1/account/{userId}/usage
   */
  getUsageForCurrentUser(): Observable<AccountUsageDto> {
    const userId = this.getCurrentUserId();
    return this.api.get<AccountUsageDto>(`${this.accountBasePath}/${userId}/usage`);
  }

  /**
   * GET /api/v1/account/plans
   */
  getAllPlans(): Observable<AccountPlanDto[]> {
    return this.api.get<AccountPlanDto[]>(this.plansBasePath);
  }

  /**
   * GET /api/v1/account/plans/{type}
   */
  getPlan(type: AccountType): Observable<AccountPlanDto> {
    return this.api.get<AccountPlanDto>(`${this.plansBasePath}/${type}`);
  }
}
