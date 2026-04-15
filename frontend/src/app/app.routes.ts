import { Routes } from '@angular/router';
import { HomeComponent } from './features/home/home.component';
import { PublicationsComponent } from './features/publications/publications.component';
import { PieceDetailComponent } from './features/piece-detail/piece-detail.component';
import { LoginComponent } from './features/login/login.component';
import { authGuard } from './core/guards/auth.guard';

// ADMIN IMPORTS
import { AdminLayoutComponent } from './features/admin/layout/admin-layout.component';
import { AdminDashboardComponent } from './features/admin/dashboard/admin-dashboard.component';
import { AdminPiecesComponent } from './features/admin/pieces/admin-pieces.component';
import { AdminCategoriesComponent } from './features/admin/categories/admin-categories.component';
import { AdminAnalyticsComponent } from './features/admin/analytics/admin-analytics.component';
import { AdminSettingsComponent } from './features/admin/settings/admin-settings.component';

export const routes: Routes = [
  // RUTAS PÚBLICAS
  { path: '', component: HomeComponent },
  { path: 'publicaciones', component: PublicationsComponent },
  { path: 'pieza/:id', component: PieceDetailComponent },
  { path: 'admin', component: LoginComponent }, // Login fuera del layout admin

  // RUTAS PROTEGIDAS (ADMINISTRACIÓN)
  { 
    path: 'admin', 
    component: AdminLayoutComponent, // Este componente tiene la Sidebar y el <router-outlet>
    canActivate: [authGuard],
    children: [
      { path: 'dashboard', component: AdminDashboardComponent, data: { breadcrumb: 'Dashboard' } }, // Se carga DENTRO del layout
      { path: 'analiticas', component: AdminAnalyticsComponent, data: { breadcrumb: 'Analíticas' } },
      { path: 'piezas', component: AdminPiecesComponent, data: { breadcrumb: 'Gestión de Piezas' } },  // Se carga DENTRO del layout
      { path: 'categorias', component: AdminCategoriesComponent, data: { breadcrumb: 'Categorías' } },
      { path: 'configuracion', component: AdminSettingsComponent, data: { breadcrumb: 'Configuración e IoT' } }
    ]
  }
];