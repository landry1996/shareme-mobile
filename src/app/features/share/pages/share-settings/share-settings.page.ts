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
  IonItem,
  IonLabel,
  IonInput,
  IonSelect,
  IonSelectOption,
  IonButton,
  ToastController
} from '@ionic/angular/standalone';
import { ReactiveFormsModule, FormBuilder } from '@angular/forms';
import { ShareTokenType } from '../../../../core/models/enums.models';

const PREF_KEY = 'shareme_share_prefs';

interface SharePreferences {
  defaultType: ShareTokenType;
  defaultExpiresInHours: number;
  defaultMaxUses: number | null;
}

@Component({
  selector: 'app-share-settings',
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
    IonCardContent,
    IonItem,
    IonLabel,
    IonInput,
    IonSelect,
    IonSelectOption,
    IonButton
  ],
  templateUrl: './share-settings.page.html',
  styleUrls: ['./share-settings.page.scss'],
})
export class ShareSettingsPage implements OnInit {

  form = this.fb.group({
    defaultType: ['STANDARD' as ShareTokenType],
    defaultExpiresInHours: [24],
    defaultMaxUses: [1]
  });

  constructor(
    private fb: FormBuilder,
    private toastCtrl: ToastController
  ) {}

  ngOnInit(): void {
    this.loadPrefs();
  }

  loadPrefs(): void {
    const raw = localStorage.getItem(PREF_KEY);
    if (!raw) return;

    try {
      const prefs = JSON.parse(raw) as SharePreferences;
      this.form.patchValue({
        defaultType: prefs.defaultType,
        defaultExpiresInHours: prefs.defaultExpiresInHours,
        defaultMaxUses: prefs.defaultMaxUses ?? 1
      });
    } catch {
      // ignore
    }
  }

  async save(): Promise<void> {
    const value = this.form.value;
    const prefs: SharePreferences = {
      defaultType: value.defaultType as ShareTokenType,
      defaultExpiresInHours: Number(value.defaultExpiresInHours) || 24,
      defaultMaxUses: value.defaultMaxUses !== null ? Number(value.defaultMaxUses) : null
    };
    localStorage.setItem(PREF_KEY, JSON.stringify(prefs));

    const toast = await this.toastCtrl.create({
      message: 'Share preferences saved ✅',
      duration: 2000,
      color: 'success',
      position: 'top'
    });
    await toast.present();
  }
}
