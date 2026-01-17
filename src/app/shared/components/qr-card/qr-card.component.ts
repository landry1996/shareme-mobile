import { CommonModule } from '@angular/common';
import { Component, Input } from '@angular/core';
import {
  IonCard,
  IonCardHeader,
  IonCardTitle,
  IonCardSubtitle,
  IonCardContent,
  IonIcon
} from '@ionic/angular/standalone';

@Component({
  selector: 'app-qr-card',
  standalone: true,
  imports: [
    CommonModule,
    IonCard,
    IonCardHeader,
    IonCardTitle,
    IonCardSubtitle,
    IonCardContent,
    IonIcon
  ],
  templateUrl: './qr-card.component.html',
  styleUrls: ['./qr-card.component.scss'],
})
export class QrCardComponent {

  @Input() title = 'Share QR';
  @Input() subtitle?: string;

  @Input() token?: string;
  @Input() expiresAt?: string;     // ISO string
  @Input() maxUses?: number | null;
  @Input() usedCount?: number;

  get isExpired(): boolean {
    if (!this.expiresAt) return false;
    const exp = new Date(this.expiresAt).getTime();
    const now = Date.now();
    return exp < now;
  }

  get remainingUsesLabel(): string {
    if (this.maxUses == null || this.maxUses === 0) {
      return 'Unlimited uses';
    }
    const used = this.usedCount ?? 0;
    const remaining = this.maxUses - used;
    return `${remaining} / ${this.maxUses} uses left`;
  }

  get expiresLabel(): string {
    if (!this.expiresAt) return 'No expiry configured';
    const d = new Date(this.expiresAt);
    return `Expires on ${d.toLocaleDateString()} ${d.toLocaleTimeString()}`;
  }
}
