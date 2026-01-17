// src/app/core/models/profile.models.ts

import { ProfileType } from './enums.models';

export interface ContactProfileCreateRequest {
  type: ProfileType;
  name: string;
  photoUrl?: string;
  avatar3dConfig?: string;
  phoneNumber?: string;
  whatsappNumber?: string;
  lineId?: string;
  email?: string;
  instagram?: string;
  facebook?: string;
  website?: string;
  company?: string;
  jobTitle?: string;
  address?: string;
  notes?: string;
  language?: string;
  visibilitySettings?: string;
}

export interface ContactProfileDto {
  id: string;
  userId: string;
  type: ProfileType;
  name: string;
  photoUrl?: string;
  avatar3dConfig?: string;
  phoneNumber?: string;
  whatsappNumber?: string;
  lineId?: string;
  email?: string;
  instagram?: string;
  facebook?: string;
  website?: string;
  company?: string;
  jobTitle?: string;
  address?: string;
  notes?: string;
  language?: string;
  isDefault: boolean;
  visibilitySettings?: string;
  createdAt: string;
  updatedAt: string;
}

export interface ContactProfileUpdateRequest {
  type?: ProfileType;
  name?: string;
  photoUrl?: string;
  avatar3dConfig?: string;
  phoneNumber?: string;
  whatsappNumber?: string;
  lineId?: string;
  email?: string;
  instagram?: string;
  facebook?: string;
  website?: string;
  company?: string;
  jobTitle?: string;
  address?: string;
  notes?: string;
  language?: string;
  visibilitySettings?: string;
}

export interface PublicContactProfileDto {
  type: ProfileType;
  displayName: string;
  photoUrl?: string;
  avatar3dConfig?: string;
  phoneNumber?: string;
  whatsappNumber?: string;
  lineId?: string;
  email?: string;
  instagram?: string;
  facebook?: string;
  website?: string;
  company?: string;
  jobTitle?: string;
  address?: string;
  notes?: string;
  language?: string;
}
