// src/app/core/models/user.models.ts

import { AccountType, Role } from './enums.models';

export interface UserDto {
  id: string;
  displayName: string;
  username: string;
  firstName: string | null;
  lastName: string | null;
  email: string;
  accountType: AccountType;
  role: Role;
  avatarUrl: string | null;
  defaultProfileId: string | null;
  preferredLanguage: string;
  createdAt: string;
  updatedAt: string;
}

export interface UserUpdateRequest {
  displayName?: string;
  firstName?: string;
  lastName?: string;
  preferredLanguage?: string;
  avatarUrl?: string;
}
