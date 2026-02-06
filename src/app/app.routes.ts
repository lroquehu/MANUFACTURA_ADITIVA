import { Routes } from '@angular/router';
import { PublicationsComponent } from './publications.component';
import { HomeComponent } from './home.component';
import { LoginComponent } from './login.component';
import { PieceDetailComponent } from './piece-detail.component'; // <--- IMPORTAR

export const routes: Routes = [
  { path: '', component: HomeComponent },
  { path: 'publicaciones', component: PublicationsComponent },
  { path: 'pieza/:id', component: PieceDetailComponent }, // <--- NUEVA RUTA
  { path: 'admin', component: LoginComponent }
];