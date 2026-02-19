import { Component, signal, inject, OnInit, PLATFORM_ID } from '@angular/core';
import { CommonModule, isPlatformBrowser } from '@angular/common';
import { RouterLink, Router } from '@angular/router';
import { HttpClient } from '@angular/common/http';
import { API_CONFIG } from '../../../core/services/api.config';

@Component({
  selector: 'app-admin-dashboard',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './admin-dashboard.component.html',
  styleUrl: './admin-dashboard.component.css'
})
export class AdminDashboardComponent implements OnInit {
  http = inject(HttpClient);
  router = inject(Router);
  platformId = inject(PLATFORM_ID);
  data = signal<any>(null);

  ngOnInit() {
    if (isPlatformBrowser(this.platformId)) {
      this.http.get(`${API_CONFIG.adminUrl}/dashboard-stats`)
        .subscribe(res => this.data.set(res));
    }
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

  logout() {
    if (isPlatformBrowser(this.platformId)) {
      localStorage.removeItem('token');
      localStorage.removeItem('user');
      this.router.navigate(['/admin']);
    }
  }
}