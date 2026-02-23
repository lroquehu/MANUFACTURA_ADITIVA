import { Injectable, inject, PLATFORM_ID, signal, computed } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { isPlatformBrowser } from '@angular/common';
import { API_CONFIG } from './api.config';
import { tap } from 'rxjs/operators';
import { Router } from '@angular/router';

@Injectable({
  providedIn: 'root'
})
export class AuthService {
  private http = inject(HttpClient);
  private router = inject(Router);
  private platformId = inject(PLATFORM_ID);

  // Señal para saber si hay usuario activo
  currentUser = signal<any>(null);
  isAdmin = computed(() => this.currentUser()?.role === 'ADMIN');

  constructor() {
    // Al iniciar, si estamos en navegador, intentamos recuperar la sesión
    if (isPlatformBrowser(this.platformId)) {
      const token = localStorage.getItem('token');
      const user = localStorage.getItem('user');
      if (token && user) {
        this.currentUser.set(JSON.parse(user));
      }
    }
  }

  login(credentials: {username: string, password: string}) {
    // Enviamos 'username' y 'password' al backend
    return this.http.post<any>(`${API_CONFIG.adminUrl}/login`, credentials)
      .pipe(
        tap(response => {
          if (response.token && isPlatformBrowser(this.platformId)) {
            // Guardar en LocalStorage
            localStorage.setItem('token', response.token);
            localStorage.setItem('user', JSON.stringify(response.user));
            
            // Actualizar estado
            this.currentUser.set(response.user);
          }
        })
      );
  }

  logout() {
    if (isPlatformBrowser(this.platformId)) {
      localStorage.removeItem('token');
      localStorage.removeItem('user');
      this.currentUser.set(null);
      this.router.navigate(['/admin']);
    }
  }

  isAuthenticated(): boolean {
    if (isPlatformBrowser(this.platformId)) {
      return !!localStorage.getItem('token');
    }
    return false;
  }
  
  getToken(): string | null {
    if (isPlatformBrowser(this.platformId)) {
      return localStorage.getItem('token');
    }
    return null;
  }
}