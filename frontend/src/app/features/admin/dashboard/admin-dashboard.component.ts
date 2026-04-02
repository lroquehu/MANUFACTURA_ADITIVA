import { Component, signal, inject, OnInit, PLATFORM_ID } from '@angular/core';
import { CommonModule, isPlatformBrowser } from '@angular/common';
import { RouterLink } from '@angular/router';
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
  platformId = inject(PLATFORM_ID);
  
  data = signal<any>(null);
  recentActivity = signal<any[]>([]);

  ngOnInit() {
    if (isPlatformBrowser(this.platformId)) {
      // 1. Cargar Estadísticas
      this.http.get<any>(`${API_CONFIG.adminUrl}/dashboard-stats`)
        .subscribe(res => this.data.set(res));

      // 2. Cargar Actividad Reciente
      this.http.get<any[]>(`${API_CONFIG.adminUrl}/piezas`)
        .subscribe(piezas => {
          const ultimas = piezas.sort((a, b) => b.id - a.id).slice(0, 5).map(p => ({
            id: p.id,
            titulo: p.nombre,
            fecha: p.creado_en || new Date(),
            estado: p.estado === 'PUBLICADO' ? 'Publicado' : 'Oculto',
            autor: 'Admin'
          }));
          this.recentActivity.set(ultimas);
        });
    }
  }
}