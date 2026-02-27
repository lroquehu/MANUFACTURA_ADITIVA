import { Component, signal, inject, OnInit, PLATFORM_ID } from '@angular/core';
import { CommonModule, isPlatformBrowser } from '@angular/common';
import { RouterLink, Router } from '@angular/router';
import { HttpClient } from '@angular/common/http';
import { API_CONFIG } from '../../../core/services/api.config';

@Component({
  selector: 'app-admin-dashboard',
  standalone: true,
  imports: [CommonModule, RouterLink],
  templateUrl: './admin-dashboard.component.html',
  styleUrl: './admin-dashboard.component.css'
})
export class AdminDashboardComponent implements OnInit {
  http = inject(HttpClient);
  router = inject(Router);
  platformId = inject(PLATFORM_ID);
  data = signal<any>(null);
  userName = signal<string>('Administrador');
  userInitial = signal<string>('A');
  isMenuOpen = signal<boolean>(false);
  
  // Datos para la UI mejorada
  today = new Date();
  recentActivity = signal<any[]>([]);

  ngOnInit() {
    if (isPlatformBrowser(this.platformId)) {
      // Recuperar nombre de usuario del localStorage
      const userStored = localStorage.getItem('user');
      if (userStored) {
        try {
          const userObj = JSON.parse(userStored);
          const name = userObj.nombreUsuario || userObj.username || 'Administrador';
          this.userName.set(name);
          this.userInitial.set(name.charAt(0).toUpperCase());
        } catch {
          this.userName.set(userStored);
          this.userInitial.set(userStored.charAt(0).toUpperCase());
        }
      }

      // 1. Cargar Estadísticas (Gráficos y Contadores)
      this.http.get<any>(`${API_CONFIG.adminUrl}/dashboard-stats`)
        .subscribe(res => this.data.set(res));

      // 2. Cargar Actividad Reciente REAL (Consultando las últimas piezas creadas)
      this.http.get<any[]>(`${API_CONFIG.adminUrl}/piezas`)
        .subscribe(piezas => {
          // Ordenamos por ID descendente (lo más nuevo primero) y tomamos las 5 últimas
          const ultimas = piezas.sort((a, b) => b.id - a.id).slice(0, 5).map(p => ({
            id: p.id, // <--- IMPORTANTE: Guardamos el ID para el enlace
            titulo: p.nombre,
            fecha: p.creado_en || new Date(), // Usamos la fecha de creación real
            estado: p.estado === 'PUBLICADO' ? 'Publicado' : 'Oculto', // Formateamos el texto
            autor: 'Admin' // Valor por defecto
          }));
          this.recentActivity.set(ultimas);
        });
    }
  }

  getGreeting(): string {
    const hour = this.today.getHours();
    if (hour < 12) return 'Buenos días';
    if (hour < 18) return 'Buenas tardes';
    return 'Buenas noches';
  }

  maxPiezas() {
    if (!this.data()?.distribucion?.length) return 1;
    return Math.max(...this.data().distribucion.map((d: any) => parseInt(d.cantidad)));
  }

  getPieGradient() {
    const total = (this.data()?.totales?.publicadas || 0) + (this.data()?.totales?.ocultas || 0);
    if (total === 0) return 'conic-gradient(#334155 0% 100%)';
    const pubPercent = (this.data()?.totales?.publicadas / total) * 100;
    return `conic-gradient(#22c55e 0% ${pubPercent}%, #f97316 ${pubPercent}% 100%)`;
  }

  getPercent(key: 'publicadas' | 'ocultas') {
    const total = (this.data()?.totales?.publicadas || 0) + (this.data()?.totales?.ocultas || 0);
    if (total === 0) return 0;
    return Math.round((this.data()?.totales[key] / total) * 100);
  }

  toggleMenu() {
    this.isMenuOpen.update(v => !v);
  }

  logout() {
    if (isPlatformBrowser(this.platformId)) {
      localStorage.removeItem('token');
      localStorage.removeItem('user');
      this.router.navigate(['/admin']);
    }
  }
}