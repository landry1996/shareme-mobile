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
  IonToggle,
  IonButton,
  IonIcon,
  IonBadge,
  LoadingController,
  ToastController,
  AlertController
} from '@ionic/angular/standalone';
import { ActivatedRoute, Router } from '@angular/router';
import { DeviceService } from '../../../../core/services/device.service';
import { DeviceDto, DeviceUpdateCapabilitiesRequest } from '../../../../core/models/device.models';
import { FormBuilder, ReactiveFormsModule } from '@angular/forms';

@Component({
  selector: 'app-device-detail',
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
    IonToggle,
    IonButton,
    IonIcon,
    IonBadge
  ],
  templateUrl: './device-detail.page.html',
  styleUrls: ['./device-detail.page.scss'],
})
export class DeviceDetailPage implements OnInit {

  device: DeviceDto | null = null;
  loading = false;
  deviceIdParam!: string;

  form = this.fb.group({
    label: [''],
    supportsBluetooth: [false],
    supportsNfc: [false],
    supportsUwb: [false],
    appVersion: ['']
  });

  constructor(
    private route: ActivatedRoute,
    private router: Router,
    private deviceService: DeviceService,
    private loadingCtrl: LoadingController,
    private toastCtrl: ToastController,
    private alertCtrl: AlertController,
    private fb: FormBuilder
  ) {}

  ngOnInit(): void {
    this.deviceIdParam = this.route.snapshot.paramMap.get('id') || '';
    if (!this.deviceIdParam) {
      this.router.navigate(['/tabs/devices']);
      return;
    }
    this.loadDevice();
  }

  async loadDevice(): Promise<void> {
    this.loading = true;

    const loading = await this.loadingCtrl.create({
      message: 'Loading device...',
      spinner: 'crescent'
    });
    await loading.present();

    this.deviceService.getDevicesForCurrentUser().subscribe({
      next: async (devices) => {
        this.device = devices.find(d => d.deviceId === this.deviceIdParam) || null;
        this.loading = false;
        await loading.dismiss();

        if (!this.device) {
          await this.showToast('Device not found.', 'danger');
          this.router.navigate(['/tabs/devices']);
          return;
        }

        this.form.patchValue({
          label: this.device.label || '',
          supportsBluetooth: this.device.supportsBluetooth,
          supportsNfc: this.device.supportsNfc,
          supportsUwb: this.device.supportsUwb,
          appVersion: this.device.appVersion || ''
        });
      },
      error: async (err) => {
        console.error('Error loading devices', err);
        this.loading = false;
        await loading.dismiss();
        await this.showToast('Unable to load device.', 'danger');
        this.router.navigate(['/tabs/devices']);
      }
    });
  }

  async saveChanges(): Promise<void> {
    if (!this.device) return;

    const loading = await this.loadingCtrl.create({
      message: 'Saving changes...',
      spinner: 'crescent'
    });
    await loading.present();

    const value = this.form.value;
    const payload: DeviceUpdateCapabilitiesRequest = {
      label: value.label || undefined,
      supportsBluetooth: value.supportsBluetooth ?? undefined,
      supportsNfc: value.supportsNfc ?? undefined,
      supportsUwb: value.supportsUwb ?? undefined,
      appVersion: value.appVersion || undefined
    };

    this.deviceService.updateCapabilities(this.device.deviceId, payload).subscribe({
      next: async (updated) => {
        this.device = updated;
        await loading.dismiss();
        await this.showToast('Device updated.', 'success');
      },
      error: async (err) => {
        console.error('Error updating device', err);
        await loading.dismiss();
        await this.showToast('Unable to update device.', 'danger');
      }
    });
  }

  async confirmDeactivate(): Promise<void> {
    if (!this.device) return;

    const alert = await this.alertCtrl.create({
      header: 'Deactivate device',
      message: 'This device will no longer be able to use your ShareMe account until it registers again. Continue?',
      buttons: [
        {
          text: 'Cancel',
          role: 'cancel'
        },
        {
          text: 'Deactivate',
          role: 'destructive',
          handler: () => this.deactivateDevice()
        }
      ]
    });

    await alert.present();
  }

  async deactivateDevice(): Promise<void> {
    if (!this.device) return;

    const loading = await this.loadingCtrl.create({
      message: 'Deactivating device...',
      spinner: 'crescent'
    });
    await loading.present();

    this.deviceService.deactivateDevice(this.device.deviceId).subscribe({
      next: async () => {
        await loading.dismiss();
        await this.showToast('Device deactivated.', 'success');
        this.router.navigate(['/tabs/devices']);
      },
      error: async (err) => {
        console.error('Error deactivating device', err);
        await loading.dismiss();
        await this.showToast('Unable to deactivate device.', 'danger');
      }
    });
  }

  getDeviceIcon(): string {
    if (!this.device) return 'hardware-chip-outline';
    if (this.device.deviceType === 'PHONE') return 'phone-portrait-outline';
    if (this.device.deviceType === 'TABLET') return 'tablet-portrait-outline';
    return 'hardware-chip-outline';
  }

  getPlatformLabel(): string {
    if (!this.device) return '';
    return `${this.device.platform} · ${this.device.deviceType}`;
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
