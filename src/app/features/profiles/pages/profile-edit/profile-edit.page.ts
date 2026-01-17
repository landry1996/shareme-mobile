import { CommonModule } from '@angular/common';
import { Component, OnInit } from '@angular/core';
import {
  IonHeader,
  IonToolbar,
  IonButtons,
  IonBackButton,
  IonTitle,
  IonButton,
  IonIcon,
  IonContent,
  IonList,
  IonListHeader,
  IonItem,
  IonLabel,
  IonInput,
  IonTextarea,
  IonSelect,
  IonSelectOption,
  LoadingController,
  ToastController
} from '@ionic/angular/standalone';
import { ActivatedRoute, Router } from '@angular/router';
import { ReactiveFormsModule, FormBuilder, Validators } from '@angular/forms';
import { ProfileService } from '../../../../core/services/profile.service';
import {
  ContactProfileCreateRequest,
  ContactProfileDto,
  ContactProfileUpdateRequest
} from '../../../../core/models/profile.models';
import { ProfileType } from '../../../../core/models/enums.models';

@Component({
  selector: 'app-profile-edit',
  standalone: true,
  imports: [
    CommonModule,
    ReactiveFormsModule,
    IonHeader,
    IonToolbar,
    IonButtons,
    IonBackButton,
    IonTitle,
    IonButton,
    IonIcon,
    IonContent,
    IonList,
    IonListHeader,
    IonItem,
    IonLabel,
    IonInput,
    IonTextarea,
    IonSelect,
    IonSelectOption
  ],
  templateUrl: './profile-edit.page.html',
  styleUrls: ['./profile-edit.page.scss'],
})
export class ProfileEditPage implements OnInit {

  profileId: string | null = null;
  mode: 'create' | 'edit' = 'create';
  profile: ContactProfileDto | null = null;
  loading = false;
  saving = false;

  profileTypes: { value: ProfileType; label: string }[] = [
    { value: 'PRO',     label: 'Professional' },
    { value: 'PRIVATE', label: 'Private' },
    { value: 'SOCIAL',  label: 'Social' },
    { value: 'DATING',  label: 'Dating' },
    { value: 'EVENT',   label: 'Event' },
  ];

  form = this.fb.group({
    type: ['PRO' as ProfileType, [Validators.required]],
    name: ['', [Validators.required, Validators.maxLength(80)]],
    phoneNumber: [''],
    whatsappNumber: [''],
    email: [''],
    company: [''],
    jobTitle: [''],
    instagram: [''],
    facebook: [''],
    website: [''],
    address: [''],
    notes: [''],
    language: ['en']
  });

  constructor(
    private fb: FormBuilder,
    private route: ActivatedRoute,
    private router: Router,
    private profileService: ProfileService,
    private loadingCtrl: LoadingController,
    private toastCtrl: ToastController
  ) {}

  ngOnInit(): void {
    const id = this.route.snapshot.paramMap.get('id');
    if (id && id !== 'new') {
      this.mode = 'edit';
      this.profileId = id;
      this.loadProfile(id);
    } else {
      this.mode = 'create';
    }
  }

  get isNew(): boolean {
    return this.mode === 'create';
  }

  get title(): string {
    return this.mode === 'create' ? 'New card' : 'Edit card';
  }

  async loadProfile(id: string): Promise<void> {
    this.loading = true;
    const loading = await this.loadingCtrl.create({
      message: 'Loading card...',
      spinner: 'crescent'
    });
    await loading.present();

    this.profileService.getProfile(id).subscribe({
      next: async (p: ContactProfileDto) => {
        this.profile = p;
        this.loading = false;
        await loading.dismiss();
        this.form.patchValue({
          type: p.type,
          name: p.name,
          phoneNumber: p.phoneNumber ?? '',
          whatsappNumber: p.whatsappNumber ?? '',
          email: p.email ?? '',
          company: p.company ?? '',
          jobTitle: p.jobTitle ?? '',
          instagram: p.instagram ?? '',
          facebook: p.facebook ?? '',
          website: p.website ?? '',
          address: p.address ?? '',
          notes: p.notes ?? '',
          language: p.language ?? 'en'
        });
      },
      error: async (err: any) => {
        console.error('Error loading profile for edit', err);
        this.loading = false;
        await loading.dismiss();
        await this.showToast('Unable to load this card.', 'danger');
        this.router.navigate(['/tabs/profiles']);
      }
    });
  }

  // alias utilisé par (click)="save()" et (ngSubmit)="save()"
  save(): Promise<void> {
    return this.onSubmit();
  }

  async onSubmit(): Promise<void> {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      await this.showToast('Please fill in required fields.', 'warning');
      return;
    }

    this.saving = true;
    const loading = await this.loadingCtrl.create({
      message: this.mode === 'create' ? 'Creating card...' : 'Saving changes...',
      spinner: 'crescent'
    });
    await loading.present();

    if (this.mode === 'create') {
      const req: ContactProfileCreateRequest = {
        type: this.form.value.type as ProfileType,
        name: this.form.value.name!,
        phoneNumber: this.emptyToUndefined(this.form.value.phoneNumber),
        whatsappNumber: this.emptyToUndefined(this.form.value.whatsappNumber),
        email: this.emptyToUndefined(this.form.value.email),
        company: this.emptyToUndefined(this.form.value.company),
        jobTitle: this.emptyToUndefined(this.form.value.jobTitle),
        instagram: this.emptyToUndefined(this.form.value.instagram),
        facebook: this.emptyToUndefined(this.form.value.facebook),
        website: this.emptyToUndefined(this.form.value.website),
        address: this.emptyToUndefined(this.form.value.address),
        notes: this.emptyToUndefined(this.form.value.notes),
        language: this.emptyToUndefined(this.form.value.language),
        photoUrl: undefined,
        avatar3dConfig: undefined,
        visibilitySettings: undefined
      };

      this.profileService.createProfile(req).subscribe({
        next: async (created: ContactProfileDto) => {
          this.saving = false;
          await loading.dismiss();
          await this.showToast('Card created successfully ✅', 'success');
          await this.router.navigate(['/tabs/profiles/preview', created.id], {replaceUrl: true});
        },
        error: async (err: any) => {
          console.error('Error creating profile', err);
          this.saving = false;
          await loading.dismiss();
          await this.showToast('Failed to create card.', 'danger');
        }
      });

    } else {
      if (!this.profileId) {
        this.saving = false;
        await loading.dismiss();
        return;
      }

      const req: ContactProfileUpdateRequest = {
        type: this.form.value.type as ProfileType,
        name: this.form.value.name ?? undefined,
        phoneNumber: this.emptyToUndefined(this.form.value.phoneNumber),
        whatsappNumber: this.emptyToUndefined(this.form.value.whatsappNumber),
        email: this.emptyToUndefined(this.form.value.email),
        company: this.emptyToUndefined(this.form.value.company),
        jobTitle: this.emptyToUndefined(this.form.value.jobTitle),
        instagram: this.emptyToUndefined(this.form.value.instagram),
        facebook: this.emptyToUndefined(this.form.value.facebook),
        website: this.emptyToUndefined(this.form.value.website),
        address: this.emptyToUndefined(this.form.value.address),
        notes: this.emptyToUndefined(this.form.value.notes),
        language: this.emptyToUndefined(this.form.value.language),
        photoUrl: undefined,
        avatar3dConfig: undefined,
        visibilitySettings: undefined
      };

      this.profileService.updateProfile(this.profileId, req).subscribe({
        next: async (updated: ContactProfileDto) => {
          this.saving = false;
          await loading.dismiss();
          await this.showToast('Card updated successfully ✅', 'success');
          this.router.navigate(['/tabs/profiles/preview', updated.id], { replaceUrl: true });
        },
        error: async (err: any) => {
          console.error('Error updating profile', err);
          this.saving = false;
          await loading.dismiss();
          await this.showToast('Failed to update card.', 'danger');
        }
      });
    }
  }

  emptyToUndefined(value: string | null | undefined): string | undefined {
    if (value === null || value === undefined) return undefined;
    const trimmed = value.trim();
    return trimmed.length === 0 ? undefined : trimmed;
  }

  cancel(): void {
    if (this.mode === 'edit' && this.profileId) {
      this.router.navigate(['/tabs/profiles/preview', this.profileId]);
    } else {
      this.router.navigate(['/tabs/profiles']);
    }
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
