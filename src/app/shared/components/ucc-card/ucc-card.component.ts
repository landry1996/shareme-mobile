import { CommonModule } from '@angular/common';
import { Component, EventEmitter, Input, Output } from '@angular/core';
import {
  IonCard,
  IonCardContent,
  IonIcon
} from '@ionic/angular/standalone';
import { ContactProfileDto } from '../../../core/models/profile.models';

@Component({
  selector: 'app-ucc-card',
  standalone: true,
  imports: [
    CommonModule,
    IonCard,
    IonCardContent,
    IonIcon
  ],
  templateUrl: './ucc-card.component.html',
  styleUrls: ['./ucc-card.component.scss'],
})
export class UccCardComponent {

  @Input() profile!: ContactProfileDto;
  @Input() selected = false;
  @Input() compact = false;

  @Output() cardClick = new EventEmitter<void>();

  onClick(): void {
    this.cardClick.emit();
  }

  get initials(): string {
    if (this.profile.name) {
      const parts = this.profile.name.trim().split(' ');
      if (parts.length === 1) {
        return parts[0].charAt(0).toUpperCase();
      }
      return (parts[0].charAt(0) + parts[1].charAt(0)).toUpperCase();
    }
    return 'U';
  }

  get primaryLine(): string {
    return this.profile.name || 'Unnamed card';
  }

  get secondaryLine(): string {
    if (this.profile.company && this.profile.jobTitle) {
      return `${this.profile.jobTitle} • ${this.profile.company}`;
    }
    if (this.profile.company) return this.profile.company;
    if (this.profile.jobTitle) return this.profile.jobTitle;
    if (this.profile.email) return this.profile.email;
    if (this.profile.phoneNumber) return this.profile.phoneNumber;
    return '';
  }

  get typeLabel(): string {
    switch (this.profile.type) {
      case 'PRO': return 'Professional';
      case 'PRIVATE': return 'Private';
      case 'SOCIAL': return 'Social';
      case 'DATING': return 'Dating';
      case 'EVENT': return 'Event';
      default: return 'Profile';
    }
  }
}
