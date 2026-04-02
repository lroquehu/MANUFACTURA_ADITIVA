import { Component, signal, inject, OnInit, CUSTOM_ELEMENTS_SCHEMA, PLATFORM_ID } from '@angular/core';
import { CommonModule, isPlatformBrowser } from '@angular/common';
import { Router } from '@angular/router';
import { FormsModule } from '@angular/forms'; // Necesario para los inputs
import { HttpClient } from '@angular/common/http';
import { AuthService } from '../../core/services/auth.service';
import { API_CONFIG } from '../../core/services/api.config';

@Component({
  selector: 'app-login',
  standalone: true,
  imports: [CommonModule, FormsModule],
  schemas: [CUSTOM_ELEMENTS_SCHEMA], // Permite usar la etiqueta <model-viewer>
  templateUrl: './login.component.html',
  styleUrl: './login.component.css'
})
export class LoginComponent implements OnInit {
  private authService = inject(AuthService);
  private router = inject(Router);
  private http = inject(HttpClient);
  
  private platformId = inject(PLATFORM_ID);

  hidePassword = signal(true);
  isLoading = false;
  errorMessage = '';
  randomModel = signal<string | null>(null);

  // Modelo exacto como lo espera tu backend ahora
  credentials = {
    username: '', 
    password: ''
  };

  ngOnInit() {
    this.injectModelViewerScript();
    this.loadRandomModel();
  }

  // 1. Inyectar script de model-viewer dinámicamente
  private injectModelViewerScript() {
    if (isPlatformBrowser(this.platformId)) {
      if (!document.querySelector('script[src*="model-viewer"]')) {
        const script = document.createElement('script');
        script.type = 'module';
        script.src = 'https://ajax.googleapis.com/ajax/libs/model-viewer/3.3.0/model-viewer.min.js';
        document.body.appendChild(script);
      }
    }
  }

  // 2. Obtener un modelo aleatorio de la API pública
  private loadRandomModel() {
    this.http.get<any[]>(`${API_CONFIG.baseUrl}/categorias/home`).subscribe({
      next: (data) => {
        // Filtramos categorías que tengan modelo
        const itemsWithModel = data.filter(item => item.model);
        if (itemsWithModel.length > 0) {
          const randomItem = itemsWithModel[Math.floor(Math.random() * itemsWithModel.length)];
          this.randomModel.set(randomItem.model);
        }
      },
      error: (err) => console.error('Error cargando modelo 3D', err)
    });
  }

  togglePassword() {
    this.hidePassword.update(v => !v);
  }

  onSubmit(event: Event) {
    event.preventDefault();
    this.isLoading = true;
    this.errorMessage = '';

    this.authService.login(this.credentials).subscribe({
      next: () => {
        // Si todo sale bien, vamos al dashboard
        this.router.navigate(['/admin/dashboard']);
      },
      error: (err) => {
        console.error(err);
        this.errorMessage = 'Usuario o contraseña incorrectos.';
        this.isLoading = false;
      }
    });
  }
}