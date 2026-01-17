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
  IonCardContent,
  IonButton,
  IonIcon,
  IonSpinner,
  LoadingController,
  ToastController
} from '@ionic/angular/standalone';
import { ActivatedRoute, Router } from '@angular/router';

import { ShareService } from '../../../../core/services/share.service';
import { PublicContactProfileDto } from '../../../../core/models/profile.models';

@Component({
  selector: 'app-share-token-detail',
  standalone: true,
  imports: [
    CommonModule,
    IonHeader,
    IonToolbar,
    IonButtons,
    IonBackButton,
    IonTitle,
    IonContent,
    IonCard,
    IonCardContent,
    IonButton,
    IonIcon,
    IonSpinner
  ],
  templateUrl: './share-token-detail.page.html',
  styleUrls: ['./share-token-detail.page.scss'],
})
export class ShareTokenDetailPage implements OnInit {

  token: string | null = null;
  profile: PublicContactProfileDto | null = null;
  loading = false;

  constructor(
    private route: ActivatedRoute,
    private shareService: ShareService,
    private loadingCtrl: LoadingController,
    private toastCtrl: ToastController,
    private router: Router
  ) {}

  ngOnInit(): void {
    this.token = this.route.snapshot.paramMap.get('token');
    if (!this.token) {
      this.router.navigate(['/tabs/share']);
      return;
    }
    this.loadPublicProfile(this.token);
  }

  async loadPublicProfile(token: string): Promise<void> {
    this.loading = true;
    const loading = await this.loadingCtrl.create({
      message: 'Loading share link...',
      spinner: 'crescent'
    });
    await loading.present();

    this.shareService.resolveToken(token).subscribe({
      next: async (p) => {
        this.profile = p;
        this.loading = false;
        await loading.dismiss();
      },
      error: async (err) => {
        console.error('Error resolving token', err);
        this.loading = false;
        await loading.dismiss();
        await this.showToast('Unable to resolve this token.', 'danger');
        this.router.navigate(['/tabs/share']);
      }
    });
  }

  async revoke(): Promise<void> {
    if (!this.token) return;
    const loading = await this.loadingCtrl.create({
      message: 'Revoking token...',
      spinner: 'crescent'
    });
    await loading.present();

    this.shareService.revokeToken(this.token).subscribe({
      next: async () => {
        await loading.dismiss();
        await this.showToast('Token revoked.', 'success');
        this.router.navigate(['/tabs/share'], { replaceUrl: true });
      },
      error: async (err) => {
        console.error('Error revoking token', err);
        await loading.dismiss();
        await this.showToast('Failed to revoke token.', 'danger');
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
