import { Routes } from '@angular/router';
import { PublicationsComponent } from './publications.component';
import { HomeComponent } from './home.component'; // Importa el nuevo HomeComponent
import { LoginComponent } from './login.component';

export const routes: Routes = [
  {
    path: '', // Ruta para la URL raíz
    component: HomeComponent // Ahora muestra el HomeComponent
  },
  {
    path: 'publicaciones',
    component: PublicationsComponent
  },
  {
    path: 'admin',
    component: LoginComponent
  }
];
