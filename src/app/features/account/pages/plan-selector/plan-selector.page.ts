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
  IonCardSubtitle,
  IonCardContent,
  IonButton,
  IonBadge,
  IonList,
  IonItem,
  IonLabel,
  IonIcon,
  LoadingController,
  ToastController,
  AlertController
} from '@ionic/angular/standalone';
import { Router } from '@angular/router';
import { AccountService } from '../../../../core/services/account.service';
import { AccountPlanDto } from '../../../../core/models/account.models';
import { AccountType } from '../../../../core/models/enums.models';
import { TokenStorageService } from '../../../../core/services/token-storage.service';
import { UserService } from '../../../../core/services/user.service';
import { AuthService } from '../../../../core/services/auth.service';

@Component({
  selector: 'app-plan-selector',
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
    IonCardHeader,
    IonCardSubtitle,
    IonCardContent,
    IonButton,
    IonBadge,
    IonList,
    IonItem,
    IonLabel,
    IonIcon
  ],
  templateUrl: './plan-selector.page.html',
  styleUrls: ['./plan-selector.page.scss'],
})
export class PlanSelectorPage implements OnInit {

  plans: AccountPlanDto[] = [];
  currentType: AccountType | null = null;
  loading = false;

  constructor(
    private accountService: AccountService,
    private tokenStorage: TokenStorageService,
    private userService: UserService,
    private authService: AuthService,
    private loadingCtrl: LoadingController,
    private toastCtrl: ToastController,
    private alertCtrl: AlertController,
    private router: Router
  ) {}

  ngOnInit(): void {
    const user = this.tokenStorage.getUser();
    if (!user) {
      this.router.navigate(['/auth/login']);
      return;
    }
    this.currentType = user.accountType;
    this.loadPlans();
  }

  async loadPlans(): Promise<void> {
    this.loading = true;

    const loading = await this.loadingCtrl.create({
      message: 'Loading plans...',
      spinner: 'crescent'
    });
    await loading.present();

    this.accountService.getAllPlans().subscribe({
      next: async (plans) => {
        this.plans = plans;
        this.loading = false;
        await loading.dismiss();
      },
      error: async (err) => {
        console.error('Error loading plans', err);
        this.loading = false;
        await loading.dismiss();
        await this.showToast('Unable to load plans.', 'danger');
      }
    });
  }

  isCurrent(plan: AccountPlanDto): boolean {
    return this.currentType === plan.type;
  }

  getBadgeColor(plan: AccountPlanDto): string {
    return this.isCurrent(plan) ? 'success' : 'medium';
  }

  async selectPlan(plan: AccountPlanDto): Promise<void> {
    if (this.isCurrent(plan)) {
      await this.showToast('This is already your current plan.', 'warning');
      return;
    }

    const alert = await this.alertCtrl.create({
      header: 'Change plan',
      message: `Switch your account to the <strong>${plan.displayName}</strong> plan?`,
      buttons: [
        {
          text: 'Cancel',
          role: 'cancel'
        },
        {
          text: 'Confirm',
          role: 'confirm',
          handler: () => this.doUpgrade(plan.type)
        }
      ]
    });

    await alert.present();
  }

  private async doUpgrade(targetType: AccountType): Promise<void> {
    const loading = await this.loadingCtrl.create({
      message: 'Updating your plan...',
      spinner: 'crescent'
    });
    await loading.present();

    this.userService.upgradeCurrentAccount(targetType).subscribe({
      next: async (user) => {
        await loading.dismiss();
        await this.showToast('Your plan has been updated.', 'success');
        // etc...
      },
      error: async (err) => {
        console.error('Error upgrading account', err);
        await loading.dismiss();
        await this.showToast('Unable to upgrade account.', 'danger');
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
