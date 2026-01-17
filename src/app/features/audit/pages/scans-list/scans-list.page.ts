import { CommonModule } from '@angular/common';
import { Component, OnInit } from '@angular/core';
import {
  IonHeader,
  IonToolbar,
  IonButtons,
  IonBackButton,
  IonTitle,
  IonContent,
  IonRefresher,
  IonRefresherContent,
  IonList,
  IonItem,
  IonLabel,
  IonIcon,
  LoadingController,
  ToastController
} from '@ionic/angular/standalone';
import { AuditService } from '../../../../core/services/audit.service';
import { ScanEventDto } from '../../../../core/models/audit.models';

@Component({
  selector: 'app-scans-list',
  standalone: true,
  imports: [
    CommonModule,
    IonHeader,
    IonToolbar,
    IonButtons,
    IonBackButton,
    IonTitle,
    IonContent,
    IonRefresher,
    IonRefresherContent,
    IonList,
    IonItem,
    IonLabel,
    IonIcon
  ],
  templateUrl: './scans-list.page.html',
  styleUrls: ['./scans-list.page.scss'],
})
export class ScansListPage implements OnInit {

  scans: ScanEventDto[] = [];
  loading = false;

  constructor(
    private auditService: AuditService,
    private loadingCtrl: LoadingController,
    private toastCtrl: ToastController
  ) {}

  ngOnInit(): void {
    this.loadScans();
  }

  async loadScans(event?: any): Promise<void> {
    if (!event) {
      this.loading = true;
    }

    const loading = !event ? await this.loadingCtrl.create({
      message: 'Loading scans...',
      spinner: 'crescent'
    }) : null;

    if (loading) {
      await loading.present();
    }

    this.auditService.getScanHistory().subscribe({
      next: async (data) => {
        this.scans = data;
        this.loading = false;
        if (loading) {
          await loading.dismiss();
        }
        if (event) {
          event.target.complete();
        }
      },
      error: async (err) => {
        console.error('Error loading scans', err);
        this.loading = false;
        if (loading) {
          await loading.dismiss();
        }
        if (event) {
          event.target.complete();
        }
        await this.showToast('Unable to load scans.', 'danger');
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
