// src/app/features/profiles/pages/profile-preview/profile-preview.page.ts

import { CommonModule } from '@angular/common';
import { Component, OnInit } from '@angular/core';
import {
  IonHeader,
  IonToolbar,
  IonButtons,
  IonBackButton,
  IonTitle,
  IonButton,
  IonIcon,
  IonContent,
  IonSpinner,
  LoadingController,
  ToastController
} from '@ionic/angular/standalone';
import { ActivatedRoute, Router } from '@angular/router';
import { ProfileService } from '../../../../core/services/profile.service';
import { ContactProfileDto } from '../../../../core/models/profile.models';
import { ProfileType } from '../../../../core/models/enums.models';
import { ShareService } from '../../../../core/services/share.service';
import { ShareTokenWithProfile } from '../../../../core/models/share.models';
import { UccCardComponent } from '../../../../shared/components/ucc-card/ucc-card.component';
import { QrCardComponent } from '../../../../shared/components/qr-card/qr-card.component';

@Component({
  selector: 'app-profile-preview',
  standalone: true,
  imports: [
    CommonModule,
    IonHeader,
    IonToolbar,
    IonButtons,
    IonBackButton,
    IonTitle,
    IonButton,
    IonIcon,
    IonContent,
    IonSpinner,
    UccCardComponent,
    QrCardComponent
  ],
  templateUrl: './profile-preview.page.html',
  styleUrls: ['./profile-preview.page.scss'],
})
export class ProfilePreviewPage implements OnInit {

  profileId!: string;
  profile: ContactProfileDto | null = null;
  currentToken: ShareTokenWithProfile | null = null;
  loading = false;

  constructor(
    private route: ActivatedRoute,
    private profileService: ProfileService,
    private shareService: ShareService,
    private loadingCtrl: LoadingController,
    private toastCtrl: ToastController,
    private router: Router
  ) {}

  ngOnInit(): void {
    this.profileId = this.route.snapshot.paramMap.get('id') ?? '';
    if (!this.profileId) {
      this.router.navigate(['/tabs/profiles']);
      return;
    }
    this.loadProfileAndToken();
  }

  async loadProfileAndToken(): Promise<void> {
    this.loading = true;

    const loadingOverlay = await this.loadingCtrl.create({
      message: 'Loading card...',
      spinner: 'crescent'
    });
    await loadingOverlay.present();

    this.profileService.getProfile(this.profileId).subscribe({
      next: async (profile: ContactProfileDto) => {
        this.profile = profile;
        this.loading = false;
        await loadingOverlay.dismiss();
        this.generateShareToken();
      },
      error: async (err: any) => {
        console.error('Error loading profile', err);
        this.loading = false;
        await loadingOverlay.dismiss();
        await this.showToast('Unable to load this card.', 'danger');
        this.router.navigate(['/tabs/profiles']);
      }
    });
  }

  generateShareToken(): void {
    if (!this.profile) {
      return;
    }

    this.shareService.createTokenForProfile(this.profile.id).subscribe({
      next: async (token: ShareTokenWithProfile) => {
        this.currentToken = token;
      },
      error: async (err: any) => {
        console.error('Error generating share token', err);
        await this.showToast('Unable to generate QR token.', 'warning');
      }
    });
  }

  getProfileTypeLabel(): string {
    if (!this.profile) return '';
    const type = this.profile.type as ProfileType;
    switch (type) {
      case 'PRO': return 'Professional';
      case 'PRIVATE': return 'Private';
      case 'SOCIAL': return 'Social';
      case 'DATING': return 'Dating';
      case 'EVENT': return 'Event';
      default: return type;
    }
  }

  getInitials(): string {
    if (!this.profile?.name) return '?';
    const parts = this.profile.name.trim().split(/\s+/);
    if (parts.length === 1) {
      return parts[0].charAt(0).toUpperCase();
    }
    return (parts[0].charAt(0) + parts[1].charAt(0)).toUpperCase();
  }

  goToEdit(): void {
    if (!this.profile) return;
    this.router.navigate(['/tabs/profiles/edit', this.profile.id]);
  }

  async showToast(message: string, color: 'success' | 'danger' | 'warning') {
    const toast = await this.toastCtrl.create({
      message,
      duration: 2300,
      position: 'top',
      color
    });
    await toast.present();
  }
}
