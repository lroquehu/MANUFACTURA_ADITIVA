import { Routes } from '@angular/router';
import { HomeComponent } from './features/home/home.component';
import { PublicationsComponent } from './features/publications/publications.component';
import { PieceDetailComponent } from './features/piece-detail/piece-detail.component';
import { LoginComponent } from './features/login/login.component';
import { DashboardComponent } from './features/admin/dashboard/dashboard.component';
import { AdminPiecesComponent } from './features/admin/pieces/admin-pieces.component';

export const routes: Routes = [
  { path: '', component: HomeComponent },
  { path: 'publicaciones', component: PublicationsComponent },
  { path: 'pieza/:id', component: PieceDetailComponent },
  
  // Rutas de Administración
  { path: 'admin', component: LoginComponent },
  { path: 'admin/dashboard', component: DashboardComponent },
  { path: 'admin/piezas', component: AdminPiecesComponent }
  // Nota: En un futuro aquí deberías poner un canActivate (Guard) para seguridad
];