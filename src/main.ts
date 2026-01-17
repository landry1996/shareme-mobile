// src/main.ts
import 'zone.js';
import { bootstrapApplication } from '@angular/platform-browser';
import {
  RouteReuseStrategy,
} from '@angular/router';
import {
  IonicRouteStrategy,
  provideIonicAngular
} from '@ionic/angular/standalone';

import { routes } from './app/app.routes';
import { AppComponent } from './app/app.component';

// ✅ IMPORTS HTTP / INTERCEPTOR
import {
  provideHttpClient,
  withInterceptorsFromDi
} from '@angular/common/http';
import { provideRouter, withPreloading, PreloadAllModules } from '@angular/router';
import { HTTP_INTERCEPTORS } from '@angular/common/http';
import { AuthInterceptor } from './app/core/interceptors/auth.interceptor';
import {
  add,
  addCircleOutline,
  chevronDownOutline,
  chevronForwardOutline,
  createOutline,
  eyeOutline,
  eyeOffOutline,
  hardwareChipOutline,
  heartOutline,
  idCardOutline,
  personCircleOutline,
  personOutline,
  phonePortraitOutline,
  pulseOutline,
  qrCodeOutline,
  saveOutline,
  scanOutline,
  settingsOutline,
  sparklesOutline,
  tabletPortraitOutline,
  trashOutline,
  callOutline,
  mailOutline,
  logoInstagram,
  logoWhatsapp,
  logoFacebook,
  globeOutline,
  closeOutline,
  checkmarkOutline,
  arrowBackOutline,
  refreshOutline,
  logOutOutline,
  timeOutline,
  flashOutline,
  briefcaseOutline
} from "ionicons/icons";
import { addIcons } from "ionicons";

addIcons({
  'id-card-outline': idCardOutline,
  'qr-code-outline': qrCodeOutline,
  'pulse-outline': pulseOutline,
  'phone-portrait-outline': phonePortraitOutline,
  'person-circle-outline': personCircleOutline,
  'person-outline': personOutline,
  'add': add,
  'add-circle-outline': addCircleOutline,
  'chevron-down-outline': chevronDownOutline,
  'chevron-forward-outline': chevronForwardOutline,
  'settings-outline': settingsOutline,
  'hardware-chip-outline': hardwareChipOutline,
  'sparkles-outline': sparklesOutline,
  'tablet-portrait-outline': tabletPortraitOutline,
  'scan-outline': scanOutline,
  'heart-outline': heartOutline,
  'save-outline': saveOutline,
  'create-outline': createOutline,
  'eye-outline': eyeOutline,
  'eye-off-outline': eyeOffOutline,
  'trash-outline': trashOutline,
  'call-outline': callOutline,
  'mail-outline': mailOutline,
  'logo-instagram': logoInstagram,
  'logo-whatsapp': logoWhatsapp,
  'logo-facebook': logoFacebook,
  'globe-outline': globeOutline,
  'close-outline': closeOutline,
  'checkmark-outline': checkmarkOutline,
  'arrow-back-outline': arrowBackOutline,
  'refresh-outline': refreshOutline,
  'log-out-outline': logOutOutline,
  'time-outline': timeOutline,
  'flash-outline': flashOutline,
  'briefcase-outline': briefcaseOutline,
});
bootstrapApplication(AppComponent, {
  providers: [
    { provide: RouteReuseStrategy, useClass: IonicRouteStrategy },
    provideIonicAngular(),

    provideRouter(routes, withPreloading(PreloadAllModules)),

    provideHttpClient(withInterceptorsFromDi()),

    {
      provide: HTTP_INTERCEPTORS,
      useClass: AuthInterceptor,
      multi: true,
    },
  ],
});
