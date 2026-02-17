import { Component, signal, inject, OnInit, PLATFORM_ID } from '@angular/core';
import { CommonModule, isPlatformBrowser } from '@angular/common';
import { RouterLink } from '@angular/router';
import { HttpClient } from '@angular/common/http';
import { API_CONFIG } from '../../../core/services/api.config';

@Component({
  selector: 'app-dashboard',
  standalone: true,
  imports: [CommonModule],
  template: `
    <div class="dashboard-container">
      <h1>Panel de Control</h1>
      <p class="subtitle">Resumen en tiempo real del catálogo digital</p>

      <!-- 1. TARJETAS DE ESTADÍSTICAS -->
      <div class="stats-grid">
        <div class="stat-card">
          <div class="icon-box blue">📦</div>
          <div class="stat-info">
            <span class="label">Total Piezas</span>
            <span class="value">{{ data()?.totales?.piezas || 0 }}</span>
          </div>
        </div>
        <div class="stat-card">
          <div class="icon-box purple">🏷️</div>
          <div class="stat-info">
            <span class="label">Categorías</span>
            <span class="value">{{ data()?.totales?.categorias || 0 }}</span>
          </div>
        </div>
        <div class="stat-card">
          <div class="icon-box green">👁️</div>
          <div class="stat-info">
            <span class="label">Publicadas</span>
            <span class="value">{{ data()?.totales?.publicadas || 0 }}</span>
          </div>
        </div>
        <div class="stat-card">
          <div class="icon-box orange">🔒</div>
          <div class="stat-info">
            <span class="label">Ocultas</span>
            <span class="value">{{ data()?.totales?.ocultas || 0 }}</span>
          </div>
        </div>
      </div>

      <!-- 2. SECCIÓN DE GRÁFICOS -->
      <div class="charts-grid">
        
        <!-- GRÁFICO A: Distribución por Categoría (Barras) -->
        <div class="chart-card">
          <h3>Piezas por Categoría</h3>
          <div class="bar-chart">
            @for (item of data()?.distribucion; track item.nombre) {
              <div class="bar-group">
                <div class="bar-header">
                  <span class="bar-label">{{ item.nombre }}</span>
                  <span class="bar-value-text">{{ item.cantidad }}</span>
                </div>
                <div class="bar-track">
                  <div class="bar-fill" [style.width.%]="(item.cantidad / maxPiezas()) * 100"></div>
                </div>
              </div>
            }
          </div>
        </div>

        <!-- GRÁFICO B: Estado del Catálogo (Circular) -->
        <div class="chart-card">
          <h3>Visibilidad del Catálogo</h3>
          <div class="pie-chart-wrapper">
             <!-- Gráfico circular hecho con CSS Conic Gradient -->
             <div class="pie-chart" [style.background]="getPieGradient()">
               <div class="pie-hole"></div>
             </div>
             
             <div class="legend">
               <div class="legend-item">
                 <span class="dot pub"></span> 
                 Publicado ({{ getPercent('publicadas') }}%)
               </div>
               <div class="legend-item">
                 <span class="dot hid"></span> 
                 Oculto ({{ getPercent('ocultas') }}%)
               </div>
             </div>
          </div>
        </div>

      </div>
    </div>
  `,
  styles: [`
    :host { display: block; animation: fadeIn 0.5s ease-out; }
    .dashboard-container { padding-bottom: 40px; }
    h1 { font-size: 2rem; margin: 0; color: var(--text-main); }
    .subtitle { color: var(--text-muted); margin-top: 5px; margin-bottom: 30px; }

    /* STATS GRID */
    .stats-grid { display: grid; grid-template-columns: repeat(auto-fit, minmax(220px, 1fr)); gap: 20px; margin-bottom: 30px; }
    .stat-card { background: var(--bg-card); border: 1px solid var(--border-color); padding: 20px; border-radius: 16px; display: flex; align-items: center; gap: 20px; transition: transform 0.2s; }
    .stat-card:hover { transform: translateY(-5px); border-color: var(--primary); }
    
    .icon-box { width: 50px; height: 50px; border-radius: 12px; display: flex; align-items: center; justify-content: center; font-size: 1.5rem; }
    .blue { background: rgba(59, 130, 246, 0.1); color: #3b82f6; }
    .purple { background: rgba(168, 85, 247, 0.1); color: #a855f7; }
    .green { background: rgba(34, 197, 94, 0.1); color: #22c55e; }
    .orange { background: rgba(249, 115, 22, 0.1); color: #f97316; }

    .stat-info { display: flex; flex-direction: column; }
    .label { color: var(--text-muted); font-size: 0.85rem; font-weight: 500; }
    .value { font-size: 1.5rem; font-weight: 800; color: var(--text-main); }

    /* CHARTS GRID */
    .charts-grid { display: grid; grid-template-columns: repeat(auto-fit, minmax(350px, 1fr)); gap: 20px; }
    .chart-card { background: var(--bg-card); border: 1px solid var(--border-color); padding: 25px; border-radius: 20px; }
    h3 { margin: 0 0 25px 0; color: var(--text-main); font-size: 1.1rem; }

    /* BAR CHART */
    .bar-group { margin-bottom: 18px; }
    .bar-header { display: flex; justify-content: space-between; margin-bottom: 6px; font-size: 0.9rem; }
    .bar-label { color: var(--text-muted); }
    .bar-value-text { color: var(--text-main); font-weight: 600; }
    .bar-track { height: 8px; background: var(--bg-input); border-radius: 4px; overflow: hidden; }
    .bar-fill { height: 100%; background: var(--primary); border-radius: 4px; transition: width 1s ease-out; }

    /* PIE CHART */
    .pie-chart-wrapper { display: flex; align-items: center; justify-content: space-around; flex-wrap: wrap; gap: 20px; }
    .pie-chart { width: 160px; height: 160px; border-radius: 50%; position: relative; display: flex; align-items: center; justify-content: center; }
    .pie-hole { width: 110px; height: 110px; background: var(--bg-card); border-radius: 50%; position: absolute; }
    
    .legend { display: flex; flex-direction: column; gap: 12px; }
    .legend-item { display: flex; align-items: center; gap: 10px; color: var(--text-muted); font-size: 0.9rem; }
    .dot { width: 12px; height: 12px; border-radius: 4px; }
    .pub { background: #22c55e; }
    .hid { background: #f97316; }

    @keyframes fadeIn { from { opacity: 0; transform: translateY(10px); } to { opacity: 1; transform: translateY(0); } }
  `]
})
export class DashboardComponent implements OnInit {
  http = inject(HttpClient);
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
}