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
  IonCardHeader,
  IonCardTitle,
  IonCardSubtitle,
  IonCardContent,
  IonButton,
  IonList,
  IonItem,
  IonLabel,
  IonIcon,
  LoadingController,
  ToastController
} from '@ionic/angular/standalone';
import { AccountService } from '../../../../core/services/account.service';
import {
  AccountPlanDto,
  AccountUsageDto,
  ResourceUsageDto
} from '../../../../core/models/account.models';
import { TokenStorageService } from '../../../../core/services/token-storage.service';
import { UserSummaryDto } from '../../../../core/models/auth.models';

@Component({
  selector: 'app-account-overview',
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
    IonCardHeader,
    IonCardTitle,
    IonCardSubtitle,
    IonCardContent,
    IonButton,
    IonList,
    IonItem,
    IonLabel,
    IonIcon
  ],
  templateUrl: './account-overview.page.html',
  styleUrls: ['./account-overview.page.scss'],
})
export class AccountOverviewPage implements OnInit, OnDestroy {

  user: UserSummaryDto | null = null;
  usage: AccountUsageDto | null = null;
  plan: AccountPlanDto | null = null;

  loading = false;
  private destroy$ = new Subject<void>();

  constructor(
    private accountService: AccountService,
    private tokenStorage: TokenStorageService,
    private loadingCtrl: LoadingController,
    private toastCtrl: ToastController,
    private router: Router
  ) {}

  ngOnInit(): void {
    this.user = this.tokenStorage.getUser();
    if (!this.user) {
      this.router.navigate(['/auth/login']);
      return;
    }
    this.loadData();
  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }

  async loadData(event?: any): Promise<void> {
    if (!this.user) return;

    if (!event) {
      this.loading = true;
    }

    const loading = !event ? await this.loadingCtrl.create({
      message: 'Loading your account...',
      spinner: 'crescent'
    }) : null;

    if (loading) await loading.present();

    this.accountService.getUsageForCurrentUser().subscribe({
      next: (usage) => {
        this.usage = usage;

        // charger ensuite le détail du plan
        this.accountService.getPlan(this.user!.accountType).subscribe({
          next: async (plan) => {
            this.plan = plan;
            this.loading = false;
            if (loading) await loading.dismiss();
            if (event) event.target.complete();
          },
          error: async (err) => {
            console.error('Error loading plan', err);
            this.loading = false;
            if (loading) await loading.dismiss();
            if (event) event.target.complete();
            await this.showToast('Unable to load plan details.', 'danger');
          }
        });
      },
      error: async (err) => {
        console.error('Error loading account usage', err);
        this.loading = false;
        if (loading) await loading.dismiss();
        if (event) event.target.complete();
        await this.showToast('Unable to load account usage.', 'danger');
      }
    });
  }

  getUsagePercent(res?: ResourceUsageDto | null): number {
    if (!res || res.unlimited || res.maxAllowed == null || res.maxAllowed === 0) {
      return 0;
    }
    const pct = (res.current / res.maxAllowed) * 100;
    return Math.min(100, Math.max(0, pct));
  }

  getUsageLabel(res?: ResourceUsageDto | null): string {
    if (!res) return '-';
    if (res.unlimited || res.maxAllowed == null) {
      return `${res.current} / ∞`;
    }
    return `${res.current} / ${res.maxAllowed}`;
  }

  goToPlans(): void {
    this.router.navigate(['/tabs/account/plans']);
  }

  goToProfileSettings(): void {
    this.router.navigate(['/tabs/account/profile-settings']);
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
