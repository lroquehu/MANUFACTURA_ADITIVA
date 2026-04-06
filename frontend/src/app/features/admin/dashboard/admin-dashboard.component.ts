import { Component, signal, inject, OnInit, PLATFORM_ID, computed } from '@angular/core';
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

  // Datos simulados para la tendencia semanal (Lunes a Domingo)
  weeklyTrend = signal<number[]>([12, 45, 32, 65, 48, 85, 54]); 
  weeklyDownloadsTrend = signal<number[]>([5, 15, 10, 25, 20, 40, 30]); 
  weeklyDays = signal<string[]>(['L', 'M', 'M', 'J', 'V', 'S', 'D']);
  maxTrend = computed(() => {
    const maxVistas = Math.max(...this.weeklyTrend()) || 1;
    const maxDescargas = Math.max(...this.weeklyDownloadsTrend()) || 1;
    return Math.max(maxVistas, maxDescargas);
  });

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
        .subscribe(res => {
          this.data.set(res);
          
          if (res.tendenciaVisitas) {
            this.weeklyTrend.set(res.tendenciaVisitas);
          }
          if (res.tendenciaDescargas) {
            this.weeklyDownloadsTrend.set(res.tendenciaDescargas);
          }

          if (res.tendenciaVisitas || res.tendenciaDescargas) {
            // Generar dinámicamente las iniciales de los últimos 7 días exactos
            const diasNombres = ['D', 'L', 'M', 'M', 'J', 'V', 'S'];
            const hoyIndex = new Date().getDay();
            const labelsTemporales = [];
            for (let i = 6; i >= 0; i--) {
              labelsTemporales.push(diasNombres[(hoyIndex - i + 7) % 7]);
            }
            this.weeklyDays.set(labelsTemporales);
          }
        });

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