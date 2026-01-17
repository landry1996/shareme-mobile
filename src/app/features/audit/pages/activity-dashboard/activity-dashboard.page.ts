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
  IonCard,
  IonCardContent,
  IonButton,
  IonIcon,
  IonList,
  IonItem,
  IonLabel,
  LoadingController,
  ToastController
} from '@ionic/angular/standalone';

import { AuditService } from '../../../../core/services/audit.service';
import {
  AuditDashboardDto,
  ScanDeviceStatsDto,
  ScanEventDto,
  MatchEventDto
} from '../../../../core/models/audit.models';

@Component({
  selector: 'app-activity-dashboard',
  standalone: true,
  imports: [
    CommonModule,
    IonHeader,
    IonToolbar,
    IonTitle,
    IonContent,
    IonRefresher,
    IonRefresherContent,
    IonCard,
    IonCardContent,
    IonButton,
    IonIcon,
    IonList,
    IonItem,
    IonLabel
  ],
  templateUrl: './activity-dashboard.page.html',
  styleUrls: ['./activity-dashboard.page.scss'],
})
export class ActivityDashboardPage implements OnInit, OnDestroy {

  dashboard: AuditDashboardDto | null = null;
  loading = false;
  private destroy$ = new Subject<void>();

  constructor(
    private auditService: AuditService,
    private loadingCtrl: LoadingController,
    private toastCtrl: ToastController,
    private router: Router
  ) {}

  ngOnInit(): void {
    this.loadDashboard();
  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }

  async loadDashboard(event?: any): Promise<void> {
    if (!event) {
      this.loading = true;
    }

    const loading = !event ? await this.loadingCtrl.create({
      message: 'Loading your activity...',
      spinner: 'crescent'
    }) : null;

    if (loading) {
      await loading.present();
    }

    this.auditService.getDashboard().subscribe({
      next: async (data) => {
        this.dashboard = data;
        this.loading = false;
        if (loading) {
          await loading.dismiss();
        }
        if (event) {
          event.target.complete();
        }
      },
      error: async (err) => {
        console.error('Error loading dashboard', err);
        this.loading = false;
        if (loading) {
          await loading.dismiss();
        }
        if (event) {
          event.target.complete();
        }
        await this.showToast('Unable to load activity data.', 'danger');
      }
    });
  }

  get recentScans(): ScanEventDto[] {
    return this.dashboard?.recentScans ?? [];
  }

  get recentMatches(): MatchEventDto[] {
    return this.dashboard?.recentMatches ?? [];
  }

  get deviceStats(): ScanDeviceStatsDto[] {
    return this.dashboard?.deviceStats ?? [];
  }

  getTotalScans(): number {
    return this.recentScans.length;
  }

  getTotalMatches(): number {
    return this.recentMatches.length;
  }

  getUniqueDevices(): number {
    return this.deviceStats.length;
  }

  goToScans(): void {
    this.router.navigate(['/tabs/activity/scans']);
  }

  goToMatches(): void {
    this.router.navigate(['/tabs/activity/matches']);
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
