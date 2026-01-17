import { CommonModule } from '@angular/common';
import { Component, OnInit, OnDestroy } from '@angular/core';
import { Router, RouterModule } from '@angular/router';
import { Subject, takeUntil } from 'rxjs';
import {
  IonHeader,
  IonToolbar,
  IonTitle,
  IonButtons,
  IonButton,
  IonIcon,
  IonContent,
  IonRefresher,
  IonRefresherContent,
  IonSpinner,
  IonFab,
  IonFabButton,
  LoadingController,
  ToastController
} from '@ionic/angular/standalone';
import { ProfileService } from '../../../../core/services/profile.service';
import { ContactProfileDto } from '../../../../core/models/profile.models';
import { UccCardComponent } from '../../../../shared/components/ucc-card/ucc-card.component';

@Component({
  selector: 'app-profiles-list',
  standalone: true,
  imports: [
    CommonModule,
    RouterModule,
    IonHeader,
    IonToolbar,
    IonTitle,
    IonButtons,
    IonButton,
    IonIcon,
    IonContent,
    IonRefresher,
    IonRefresherContent,
    IonSpinner,
    IonFab,
    IonFabButton,
    UccCardComponent,
  ],
  templateUrl: './profiles-list.page.html',
  styleUrls: ['./profiles-list.page.scss'],
})
export class ProfilesListPage implements OnInit, OnDestroy {

  profiles: ContactProfileDto[] = [];
  loading = false;
  private destroy$ = new Subject<void>();

  constructor(
    private profileService: ProfileService,
    private loadingCtrl: LoadingController,
    private toastCtrl: ToastController,
    private router: Router
  ) {}

  ngOnInit(): void {
    this.loadProfiles();
  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }

  async loadProfiles(event?: any): Promise<void> {
    if (!event) {
      this.loading = true;
    }

    let loadingOverlay: HTMLIonLoadingElement | undefined;

    if (!event) {
      loadingOverlay = await this.loadingCtrl.create({
        message: 'Loading your cards...',
        spinner: 'crescent'
      });
      await loadingOverlay.present();
    }

    this.profileService.getProfilesForCurrentUser()
      .pipe(takeUntil(this.destroy$))
      .subscribe({
        next: async (res: ContactProfileDto[]) => {
          this.profiles = res;
          this.loading = false;
          if (event) {
            event.target.complete();
          }
          if (loadingOverlay) {
            await loadingOverlay.dismiss();
          }
        },
        error: async (err: any) => {
          console.error('Error loading profiles', err);
          this.loading = false;
          if (event) {
            event.target.complete();
          }
          if (loadingOverlay) {
            await loadingOverlay.dismiss();
          }
          await this.showToast('Unable to load your cards.', 'danger');
        }
      });
  }

  /**
   * Quand on clique sur une carte UCC
   */
  openProfile(profile: ContactProfileDto): void {
    this.router.navigate(['/tabs/profiles/preview', profile.id]);
  }

  createProfile(): void {
    console.log('CLICK CREATE PROFILE');
    this.router.navigate(['/tabs/profiles/edit', 'new']);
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
