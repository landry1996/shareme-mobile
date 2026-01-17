import { CommonModule } from '@angular/common';
import { Component } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import {
  IonContent,
  IonCard,
  IonCardHeader,
  IonCardTitle,
  IonCardSubtitle,
  IonCardContent,
  IonItem,
  IonLabel,
  IonInput,
  IonButton,
  IonIcon,
  IonSelect,
  IonSelectOption,
  IonSegment,
  IonSegmentButton,
  LoadingController,
  ToastController
} from '@ionic/angular/standalone';
import { Router } from '@angular/router';
import { AuthService } from '../../../../core/services/auth.service';
import { RegisterRequest } from '../../../../core/models/auth.models';
import { AccountType } from '../../../../core/models/enums.models';

@Component({
  selector: 'app-register',
  standalone: true,
  imports: [
    CommonModule,
    ReactiveFormsModule,
    IonContent,
    IonCard,
    IonCardHeader,
    IonCardTitle,
    IonCardSubtitle,
    IonCardContent,
    IonItem,
    IonLabel,
    IonInput,
    IonButton,
    IonIcon,
    IonSelect,
    IonSelectOption,
    IonSegment,
    IonSegmentButton
  ],
  templateUrl: './register.page.html',
  styleUrls: ['./register.page.scss'],
})
export class RegisterPage {

  // Formulaire d’inscription
  form = this.fb.group({
    firstName: ['', [Validators.required, Validators.maxLength(80)]],
    lastName: ['', [Validators.required, Validators.maxLength(80)]],
    username: ['', [Validators.required, Validators.maxLength(80)]],
    email: ['', [Validators.required, Validators.email]],
    password: ['', [Validators.required, Validators.minLength(6)]],
    confirmPassword: ['', [Validators.required, Validators.minLength(6)]],
    accountType: ['FREE' as AccountType],    // FREE par défaut
    preferredLanguage: ['en']                // anglais par défaut
  });

  passwordVisible = false;
  confirmPasswordVisible = false;

  constructor(
    private fb: FormBuilder,
    private authService: AuthService,
    private loadingCtrl: LoadingController,
    private toastCtrl: ToastController,
    private router: Router
  ) {}

  get f() {
    return this.form.controls;
  }

  passwordsMismatch(): boolean {
    const pwd = this.form.get('password')?.value;
    const confirm = this.form.get('confirmPassword')?.value;
    return !!pwd && !!confirm && pwd !== confirm;
  }

  async onSubmit(): Promise<void> {
    if (this.form.invalid || this.passwordsMismatch()) {
      this.form.markAllAsTouched();
      if (this.passwordsMismatch()) {
        await this.showToast('Passwords do not match.', 'warning');
      } else {
        await this.showToast('Please fill in all required fields.', 'warning');
      }
      return;
    }

    const loading = await this.loadingCtrl.create({
      message: 'Creating your account...',
      spinner: 'crescent'
    });
    await loading.present();

    const value = this.form.value;

    const payload: RegisterRequest = {
      email: value.email!,
      password: value.password!,
      username: value.username || undefined,
      firstName: value.firstName || undefined,
      lastName: value.lastName || undefined,
      requestedAccountType: value.accountType || 'FREE',
      preferredLanguage: value.preferredLanguage || 'en'
    };

    this.authService.register(payload).subscribe({
      next: async () => {
        await loading.dismiss();
        await this.showToast('Account created. Welcome to ShareMe ✨', 'success');
        this.router.navigateByUrl('/tabs', { replaceUrl: true });
      },
      error: async (err) => {
        console.error('Register error', err);
        await loading.dismiss();
        const msg = err?.error?.message || 'Unable to create account. Please try again.';
        await this.showToast(msg, 'danger');
      }
    });
  }

  togglePasswordVisibility(): void {
    this.passwordVisible = !this.passwordVisible;
  }

  toggleConfirmPasswordVisibility(): void {
    this.confirmPasswordVisible = !this.confirmPasswordVisible;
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

  goToLogin(): void {
    this.router.navigate(['/auth/login']);
  }
}
