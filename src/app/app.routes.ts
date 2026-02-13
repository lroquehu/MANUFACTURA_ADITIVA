import { Routes } from '@angular/router';
import { PublicationsComponent } from './publications/publications.component';
import { HomeComponent } from './home/home.component';
import { LoginComponent } from './login/login.component';
import { PieceDetailComponent } from './piece-detail/piece-detail.component';

export const routes: Routes = [
  { path: '', component: HomeComponent },
  { path: 'publicaciones', component: PublicationsComponent },
  { path: 'pieza/:id', component: PieceDetailComponent },
  { path: 'admin', component: LoginComponent }
];