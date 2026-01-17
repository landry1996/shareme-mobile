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
  IonAvatar,
  LoadingController,
  ToastController
} from '@ionic/angular/standalone';
import { AuditService } from '../../../../core/services/audit.service';
import {
  MatchEventDto,
  RomanticMatchGroupDto
} from '../../../../core/models/audit.models';

@Component({
  selector: 'app-matches-list',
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
    IonIcon,
    IonAvatar
  ],
  templateUrl: './matches-list.page.html',
  styleUrls: ['./matches-list.page.scss'],
})
export class MatchesListPage implements OnInit {

  matches: MatchEventDto[] = [];
  romanticGroups: RomanticMatchGroupDto[] = [];
  loading = false;

  constructor(
    private auditService: AuditService,
    private loadingCtrl: LoadingController,
    private toastCtrl: ToastController
  ) {}

  ngOnInit(): void {
    this.loadMatches();
  }

  async loadMatches(event?: any): Promise<void> {
    if (!event) {
      this.loading = true;
    }

    const loading = !event ? await this.loadingCtrl.create({
      message: 'Loading matches...',
      spinner: 'crescent'
    }) : null;

    if (loading) {
      await loading.present();
    }

    // on combine les deux appels
    this.auditService.getMatches().subscribe({
      next: async (matches) => {
        this.matches = matches;
        // on enchaîne avec les romantic groups
        this.auditService.getRomanticMatches().subscribe({
          next: async (groups) => {
            this.romanticGroups = groups;
            this.loading = false;
            if (loading) {
              await loading.dismiss();
            }
            if (event) {
              event.target.complete();
            }
          },
          error: async (err2) => {
            console.error('Error loading romantic matches', err2);
            this.loading = false;
            if (loading) {
              await loading.dismiss();
            }
            if (event) {
              event.target.complete();
            }
            await this.showToast('Unable to load romantic matches.', 'warning');
          }
        });
      },
      error: async (err) => {
        console.error('Error loading matches', err);
        this.loading = false;
        if (loading) {
          await loading.dismiss();
        }
        if (event) {
          event.target.complete();
        }
        await this.showToast('Unable to load matches.', 'danger');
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
