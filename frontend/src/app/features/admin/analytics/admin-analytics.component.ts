import { Component, signal, inject, OnInit, PLATFORM_ID, computed } from '@angular/core';
import { CommonModule, isPlatformBrowser } from '@angular/common';
import { HttpClient } from '@angular/common/http';
import { API_CONFIG } from '../../../core/services/api.config';

@Component({
  selector: 'app-admin-analytics',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './admin-analytics.component.html',
  styleUrl: './admin-analytics.component.css'
})
export class AdminAnalyticsComponent implements OnInit {
  http = inject(HttpClient);
  platformId = inject(PLATFORM_ID);
  data = signal<any>(null);

  // Señales para el gráfico mensual
  monthlyLabels = signal<string[]>([]);
  monthlyViews = signal<number[]>([]);
  monthlyDownloads = signal<number[]>([]);
  maxMonthly = computed(() => {
    const v = Math.max(...this.monthlyViews(), 0);
    const d = Math.max(...this.monthlyDownloads(), 0);
    return Math.max(v, d, 1);
  });

  ngOnInit() {
    if (isPlatformBrowser(this.platformId)) {
      this.http.get<any>(`${API_CONFIG.adminUrl}/dashboard-stats`)
        .subscribe(res => {
          this.data.set(res);
          
          if (res.tendenciaMensualVisitas) {
            this.monthlyViews.set(res.tendenciaMensualVisitas.map((m: any) => m.cantidad));
            // Formatear etiquetas "YYYY-MM" -> "Ene, Feb..."
            const mesesNombres = ['Ene', 'Feb', 'Mar', 'Abr', 'May', 'Jun', 'Jul', 'Ago', 'Sep', 'Oct', 'Nov', 'Dic'];
            const labels = res.tendenciaMensualVisitas.map((m: any) => {
              const [yyyy, mm] = m.mes.split('-');
              return mesesNombres[parseInt(mm) - 1];
            });
            this.monthlyLabels.set(labels);
          }
          if (res.tendenciaMensualDescargas) {
            this.monthlyDownloads.set(res.tendenciaMensualDescargas.map((m: any) => m.cantidad));
          }
        });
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
}