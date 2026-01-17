import { CommonModule } from '@angular/common';
import { Component, OnInit, OnDestroy } from '@angular/core';
import { Router } from '@angular/router';
import { Subject, takeUntil } from 'rxjs';
import {
  IonHeader,
  IonToolbar,
  IonTitle,
  IonContent,
  IonRefresher,
  IonRefresherContent,
  IonList,
  IonItem,
  IonLabel,
  IonIcon,
  IonBadge,
  LoadingController,
  ToastController
} from '@ionic/angular/standalone';
import { DeviceService } from '../../../../core/services/device.service';
import { DeviceDto } from '../../../../core/models/device.models';

@Component({
  selector: 'app-devices-list',
  standalone: true,
  imports: [
    CommonModule,
    IonHeader,
    IonToolbar,
    IonTitle,
    IonContent,
    IonRefresher,
    IonRefresherContent,
    IonList,
    IonItem,
    IonLabel,
    IonIcon,
    IonBadge
  ],
  templateUrl: './devices-list.page.html',
  styleUrls: ['./devices-list.page.scss'],
})
export class DevicesListPage implements OnInit, OnDestroy {

  devices: DeviceDto[] = [];
  loading = false;
  private destroy$ = new Subject<void>();

  constructor(
    private deviceService: DeviceService,
    private loadingCtrl: LoadingController,
    private toastCtrl: ToastController,
    private router: Router
  ) {}

  ngOnInit(): void {
    this.loadDevices();
  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }

  async loadDevices(event?: any): Promise<void> {
    if (!event) {
      this.loading = true;
    }

    const loading = !event ? await this.loadingCtrl.create({
      message: 'Loading your devices...',
      spinner: 'crescent'
    }) : null;

    if (loading) {
      await loading.present();
    }

    this.deviceService.getDevicesForCurrentUser().subscribe({
      next: async (data) => {
        this.devices = data;
        this.loading = false;
        if (loading) await loading.dismiss();
        if (event) event.target.complete();
      },
      error: async (err) => {
        console.error('Error loading devices', err);
        this.loading = false;
        if (loading) await loading.dismiss();
        if (event) event.target.complete();
        await this.showToast('Unable to load devices.', 'danger');
      }
    });
  }

  getDeviceIcon(device: DeviceDto): string {
    if (device.deviceType === 'PHONE') {
      return 'phone-portrait-outline';
    }
    if (device.deviceType === 'TABLET') {
      return 'tablet-portrait-outline';
    }
    return 'hardware-chip-outline';
  }

  getPlatformLabel(device: DeviceDto): string {
    return `${device.platform} · ${device.deviceType}`;
  }

  openDevice(device: DeviceDto): void {
    // on utilise deviceId comme identifiant dans l’URL
    this.router.navigate(['/tabs/devices', device.deviceId]);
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
