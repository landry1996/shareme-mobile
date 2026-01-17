import { CommonModule } from '@angular/common';
import { Component, OnInit, OnDestroy } from '@angular/core';
import { Router } from '@angular/router';
import { ReactiveFormsModule, FormBuilder, Validators } from '@angular/forms';
import { Subject, takeUntil } from 'rxjs';
import {
  IonHeader,
  IonToolbar,
  IonTitle,
  IonButtons,
  IonButton,
  IonIcon,
  IonContent,
  IonCard,
  IonCardHeader,
  IonCardTitle,
  IonCardSubtitle,
  IonCardContent,
  IonItem,
  IonLabel,
  IonSelect,
  IonSelectOption,
  IonSegment,
  IonSegmentButton,
  IonInput,
  IonToggle,
  IonList,
  IonItemSliding,
  IonItemOptions,
  IonItemOption,
  IonAvatar,
  LoadingController,
  ToastController
} from '@ionic/angular/standalone';

import { ProfileService } from '../../../../core/services/profile.service';
import { ShareService } from '../../../../core/services/share.service';
import { ContactProfileDto } from '../../../../core/models/profile.models';
import {
  ShareTokenCreateRequest,
  ShareTokenWithProfile
} from '../../../../core/models/share.models';
import { ShareTokenType } from '../../../../core/models/enums.models';

@Component({
  selector: 'app-share-home',
  standalone: true,
  imports: [
    CommonModule,
    ReactiveFormsModule,
    IonHeader,
    IonToolbar,
    IonTitle,
    IonButtons,
    IonButton,
    IonIcon,
    IonContent,
    IonCard,
    IonCardHeader,
    IonCardTitle,
    IonCardSubtitle,
    IonCardContent,
    IonItem,
    IonLabel,
    IonSelect,
    IonSelectOption,
    IonSegment,
    IonSegmentButton,
    IonInput,
    IonToggle,
    IonList,
    IonItemSliding,
    IonItemOptions,
    IonItemOption,
    IonAvatar
  ],
  templateUrl: './share-home.page.html',
  styleUrls: ['./share-home.page.scss'],
})
export class ShareHomePage implements OnInit, OnDestroy {

  profiles: ContactProfileDto[] = [];
  recentTokens: ShareTokenWithProfile[] = [];

  loadingProfiles = false;
  generating = false;
  private destroy$ = new Subject<void>();

  shareForm = this.fb.group({
    profileId: ['', [Validators.required]],
    type: ['STANDARD' as ShareTokenType, [Validators.required]],
    expiresInHours: [24, [Validators.required, Validators.min(1)]],
    maxUses: [1],
    oneTimeView: [false],
    autoDeleteOnUse: [false]
  });

  constructor(
    private fb: FormBuilder,
    private profileService: ProfileService,
    private shareService: ShareService,
    private loadingCtrl: LoadingController,
    private toastCtrl: ToastController,
    private router: Router
  ) {}

  ngOnInit(): void {
    this.loadProfiles();
    this.shareService.recentTokens$
      .pipe(takeUntil(this.destroy$))
      .subscribe(tokens => {
        this.recentTokens = tokens;
      });
  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }

  async loadProfiles(): Promise<void> {
    this.loadingProfiles = true;
    const loading = await this.loadingCtrl.create({
      message: 'Loading your cards...',
      spinner: 'crescent'
    });
    await loading.present();

    this.profileService.getProfilesForCurrentUser().subscribe({
      next: async (profiles) => {
        this.profiles = profiles;
        this.loadingProfiles = false;
        await loading.dismiss();

        if (profiles.length > 0 && !this.shareForm.value.profileId) {
          this.shareForm.patchValue({ profileId: profiles[0].id });
        }
      },
      error: async (err) => {
        console.error('Error loading profiles', err);
        this.loadingProfiles = false;
        await loading.dismiss();
        await this.showToast('Unable to load your cards.', 'danger');
      }
    });
  }

  getProfileName(profileId: string | null | undefined): string {
    if (!profileId) return '';
    const p = this.profiles.find(x => x.id === profileId);
    return p ? p.name : '';
  }


  async onGenerateToken(): Promise<void> {
    if (this.shareForm.invalid) {
      this.shareForm.markAllAsTouched();
      await this.showToast('Please complete the form.', 'warning');
      return;
    }

    const formValue = this.shareForm.value;
    const profileId = formValue.profileId!;
    const type = formValue.type as ShareTokenType;
    const hours = Number(formValue.expiresInHours) || 24;

    const expiresAt = new Date();
    expiresAt.setHours(expiresAt.getHours() + hours);

    const request: ShareTokenCreateRequest = {
      profileId,
      type,
      expiresAt: expiresAt.toISOString(),
      maxUses: formValue.maxUses ?? undefined,
      oneTimeView: formValue.oneTimeView ?? undefined,
      autoDeleteOnUse: formValue.autoDeleteOnUse ?? undefined,
      autoDeleteAt: undefined,
      forcedLanguage: undefined,
      aliasPhoneNumber: undefined
    };

    const loading = await this.loadingCtrl.create({
      message: 'Generating your QR link...',
      spinner: 'crescent'
    });
    await loading.present();
    this.generating = true;

    this.shareService.createShareToken(request).subscribe({
      next: async (token) => {
        this.generating = false;
        await loading.dismiss();
        await this.showToast('Share link created ✅', 'success');
        // On pourrait rediriger vers le détail
        this.router.navigate(['/tabs/share/token', token.token]);
      },
      error: async (err) => {
        console.error('Error creating share token', err);
        this.generating = false;
        await loading.dismiss();
        await this.showToast('Failed to create share link.', 'danger');
      }
    });
  }

  onOpenToken(token: ShareTokenWithProfile): void {
    this.router.navigate(['/tabs/share/token', token.token]);
  }

  async onRevokeToken(token: ShareTokenWithProfile): Promise<void> {
    const loading = await this.loadingCtrl.create({
      message: 'Revoking token...',
      spinner: 'crescent'
    });
    await loading.present();

    this.shareService.revokeToken(token.token).subscribe({
      next: async () => {
        await loading.dismiss();
        await this.showToast('Token revoked.', 'success');
      },
      error: async (err) => {
        console.error('Error revoking token', err);
        await loading.dismiss();
        await this.showToast('Failed to revoke token.', 'danger');
      }
    });
  }

  goToSettings(): void {
    this.router.navigate(['/tabs/share/settings']);
  }

  async showToast(message: string, color: 'success' | 'warning' | 'danger') {
    const toast = await this.toastCtrl.create({
      message,
      duration: 2500,
      position: 'top',
      color
    });
    await toast.present();
  }
}
