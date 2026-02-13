import { Routes } from '@angular/router';
import { HomeComponent } from './features/home/home.component';
import { PublicationsComponent } from './features/publications/publications.component';
import { PieceDetailComponent } from './features/piece-detail/piece-detail.component';
import { LoginComponent } from './features/login/login.component';

export const routes: Routes = [
  { path: '', component: HomeComponent },
  { path: 'publicaciones', component: PublicationsComponent },
  { path: 'pieza/:id', component: PieceDetailComponent },
  { path: 'admin', component: LoginComponent }
];