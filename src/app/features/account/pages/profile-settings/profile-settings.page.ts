import { CommonModule } from '@angular/common';
import { Component, OnInit } from '@angular/core';
import {
  IonHeader,
  IonToolbar,
  IonButtons,
  IonBackButton,
  IonTitle,
  IonContent,
  IonCard,
  IonCardHeader,
  IonCardTitle,
  IonCardSubtitle,
  IonCardContent,
  IonItem,
  IonLabel,
  IonInput,
  IonSelect,
  IonSelectOption,
  IonButton,
  LoadingController,
  ToastController
} from '@ionic/angular/standalone';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router } from '@angular/router';
import { UserService } from '../../../../core/services/user.service';
import { UserDto, UserUpdateRequest } from '../../../../core/models/user.models';
import { AuthService } from '../../../../core/services/auth.service';

@Component({
  selector: 'app-profile-settings',
  standalone: true,
  imports: [
    CommonModule,
    ReactiveFormsModule,
    IonHeader,
    IonToolbar,
    IonButtons,
    IonBackButton,
    IonTitle,
    IonContent,
    IonCard,
    IonCardHeader,
    IonCardTitle,
    IonCardSubtitle,
    IonCardContent,
    IonItem,
    IonLabel,
    IonInput,
    IonSelect,
    IonSelectOption,
    IonButton
  ],
  templateUrl: './profile-settings.page.html',
  styleUrls: ['./profile-settings.page.scss'],
})
export class ProfileSettingsPage implements OnInit {

  user: UserDto | null = null;
  loading = false;

  languages = [
    { code: 'en', label: 'English' },
    { code: 'fr', label: 'Français' },
    { code: 'ja', label: '日本語' }
  ];

  form = this.fb.group({
    displayName: ['', [Validators.maxLength(160)]],
    firstName: ['', [Validators.maxLength(80)]],
    lastName: ['', [Validators.maxLength(80)]],
    preferredLanguage: [''],
    avatarUrl: ['']
  });

  constructor(
    private userService: UserService,
    private authService: AuthService,
    private fb: FormBuilder,
    private loadingCtrl: LoadingController,
    private toastCtrl: ToastController,
    private router: Router
  ) {}

  ngOnInit(): void {
    this.loadUser();
  }

  async loadUser(): Promise<void> {
    this.loading = true;
    const loading = await this.loadingCtrl.create({
      message: 'Loading profile...',
      spinner: 'crescent'
    });
    await loading.present();

    this.userService.getCurrentUser().subscribe({
      next: async (user: UserDto) => {
        this.user = user;
        await loading.dismiss();
        this.form.patchValue({
          displayName: user.displayName,
          firstName: user.firstName,
          lastName: user.lastName,
          preferredLanguage: user.preferredLanguage,
          avatarUrl: user.avatarUrl
        });
      },
      error: async (err: any) => {
        console.error('Error loading profile', err);
        await loading.dismiss();
        await this.showToast('Unable to load your profile.', 'danger');
      }
    });
  }

  async save(): Promise<void> {
    if (this.form.invalid || !this.user) {
      this.form.markAllAsTouched();
      return;
    }

    const loading = await this.loadingCtrl.create({
      message: 'Saving profile...',
      spinner: 'crescent'
    });
    await loading.present();

    const value = this.form.value;
    const payload: UserUpdateRequest = {
      displayName: value.displayName || undefined,
      firstName: value.firstName || undefined,
      lastName: value.lastName || undefined,
      preferredLanguage: value.preferredLanguage || undefined,
      avatarUrl: value.avatarUrl || undefined
    };

    this.userService.updateCurrentUser(payload).subscribe({
      next: async (updated) => {
        this.user = updated;
        await loading.dismiss();
        await this.showToast('Profile updated.', 'success');

        // refresh /me pour mettre à jour le cache du user summary
        this.authService.me().subscribe({
          next: () => {},
          error: (err) => console.warn('Error refreshing /me after profile update', err)
        });
      },
      error: async (err) => {
        console.error('Error updating profile', err);
        await loading.dismiss();
        await this.showToast('Unable to update profile.', 'danger');
      }
    });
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
