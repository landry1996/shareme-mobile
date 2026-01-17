import { Routes } from '@angular/router';
import { authGuardFn } from './core/guards/auth.guard';

export const routes: Routes = [
  // Redirection racine -> écran de login
  {
    path: '',
    pathMatch: 'full',
    redirectTo: 'auth/login'
  },

  // ====== BLOC AUTH (public) ======
  {
    path: 'auth',
    children: [
      {
        path: 'login',
        loadComponent: () =>
          import('./features/auth/pages/login/login.page')
            .then(m => m.LoginPage)
      },
      {
        path: 'register',
        loadComponent: () =>
          import('./features/auth/pages/register/register.page')
            .then(m => m.RegisterPage) // tu pourras la créer plus tard
      },
      {
        path: 'onboarding',
        loadComponent: () =>
          import('./features/auth/pages/onboarding/onboarding.page')
            .then(m => m.OnboardingPage) // optionnel, plus tard
      }
    ]
  },

  // ====== TABS PRINCIPALES (protégées par authGuardFn) ======
  {
    path: 'tabs',
    canActivate: [authGuardFn],
    loadComponent: () =>
      import('./features/tabs/tabs.page')
        .then(m => m.TabsPage),
    children: [
      // /tabs -> /tabs/profiles
      {
        path: '',
        pathMatch: 'full',
        redirectTo: 'profiles'
      },

      // Cartes de contact (profils)
      {
        path: 'profiles',
        children: [
          {
            path: '',
            loadComponent: () =>
              import('./features/profiles/pages/profiles-list/profiles-list.page')
                .then(m => m.ProfilesListPage)
          },
          {
            path: 'edit/:id',
            loadComponent: () =>
              import('./features/profiles/pages/profile-edit/profile-edit.page')
                .then(m => m.ProfileEditPage)
          },
          {
            path: 'preview/:id',
            loadComponent: () =>
              import('./features/profiles/pages/profile-preview/profile-preview.page')
                .then(m => m.ProfilePreviewPage)
          }
        ]
      },

      // Partage / QR / tokens
      {
        path: 'share',
        loadComponent: () =>
          import('./features/share/pages/share-home/share-home.page')
            .then(m => m.ShareHomePage)
      },
      {
        path: 'share/token/:token',
        loadComponent: () =>
          import('./features/share/pages/share-token-detail/share-token-detail.page')
            .then(m => m.ShareTokenDetailPage) // à créer plus tard
      },
      {
        path: 'share/settings',
        loadComponent: () =>
          import('./features/share/pages/share-settings/share-settings.page')
            .then(m => m.ShareSettingsPage) // à créer plus tard
      },

      // Activité / Audit
      {
        path: 'activity',
        loadComponent: () =>
          import('./features/audit/pages/activity-dashboard/activity-dashboard.page')
            .then(m => m.ActivityDashboardPage)
      },
      {
        path: 'activity/scans',
        loadComponent: () =>
          import('./features/audit/pages/scans-list/scans-list.page')
            .then(m => m.ScansListPage) // à créer plus tard
      },
      {
        path: 'activity/matches',
        loadComponent: () =>
          import('./features/audit/pages/matches-list/matches-list.page')
            .then(m => m.MatchesListPage) // à créer plus tard
      },

      // Devices
      {
        path: 'devices',
        loadComponent: () =>
          import('./features/devices/pages/devices-list/devices-list.page')
            .then(m => m.DevicesListPage)
      },
      {
        path: 'devices/:id',
        loadComponent: () =>
          import('./features/devices/pages/device-detail/device-detail.page')
            .then(m => m.DeviceDetailPage) // à créer plus tard
      },

      // Compte / Plan
      {
        path: 'account',
        loadComponent: () =>
          import('./features/account/pages/account-overview/account-overview.page')
            .then(m => m.AccountOverviewPage)
      },
      {
        path: 'account/plans',
        loadComponent: () =>
          import('./features/account/pages/plan-selector/plan-selector.page')
            .then(m => m.PlanSelectorPage) // à créer plus tard
      },
      {
        path: 'account/profile-settings',
        loadComponent: () =>
          import('./features/account/pages/profile-settings/profile-settings.page')
            .then(m => m.ProfileSettingsPage) // à créer plus tard
      }
    ]
  },

  // ====== WILDCARD : tout le reste -> login ======
  {
    path: '**',
    redirectTo: 'auth/login'
  }
];
