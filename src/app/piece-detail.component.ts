import { Component, inject, signal, OnInit, PLATFORM_ID, CUSTOM_ELEMENTS_SCHEMA } from '@angular/core';
import { CommonModule, isPlatformBrowser } from '@angular/common'; 
import { ActivatedRoute, RouterLink } from '@angular/router';
import { HttpClient } from '@angular/common/http';
import { API_CONFIG } from './api.config';

@Component({
  selector: 'app-piece-detail',
  standalone: true,
  imports: [CommonModule, RouterLink],
  schemas: [CUSTOM_ELEMENTS_SCHEMA],
  template: `
    <div class="detail-container">
      
      <a routerLink="/publicaciones" class="back-link">
        <svg width="20" height="20" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" d="M10 19l-7-7m0 0l7-7m-7 7h18"></path></svg>
        Volver al catálogo
      </a>

      @if (piece(); as p) {
        <div class="split-layout">
          
          <div class="visual-panel">
            
            <model-viewer 
              *ngIf="p.modelo_url"
              [src]="p.modelo_url" 
              alt="Modelo 3D"
              auto-rotate
              camera-controls
              ar
              shadow-intensity="1"
              camera-orbit="45deg 55deg 2.5m"
              field-of-view="30deg"
              style="width: 100%; height: 100%; --poster-color: transparent;">
              
              <div slot="progress-bar" class="loading-bar"></div>
            </model-viewer>

            <img 
              *ngIf="!p.modelo_url"
              [src]="p.imagen_url || 'assets/img/placeholder.jpg'" 
              [alt]="p.nombre" 
              class="main-image"
              onError="this.src='assets/img/placeholder.jpg'">

            <div class="viewer-badge">
              <span class="dot"></span>
              {{ p.modelo_url ? 'Interactivo 3D' : 'Imagen Estática' }}
            </div>
          </div>

          <div class="info-panel">
            <div class="header-info">
              <span class="category-pill">CATÁLOGO 00{{ p.id }}</span>
              <h1 class="title">{{ p.nombre }}</h1>
              <div class="date-badge">Escaneado: {{ p.creado_en | date:'mediumDate' }}</div>
            </div>

            <p class="description">{{ p.descripcion }}</p>

            <div class="divider"></div>

            <div class="specs-box" *ngIf="p.detalles_tecnicos as specs">
              <h3 class="specs-title">Especificaciones Técnicas</h3>
              <div class="specs-grid">
                <div class="spec-item" *ngIf="specs.material">
                  <span class="label">Material</span>
                  <span class="value">{{ specs.material }}</span>
                </div>
                <div class="spec-item" *ngIf="specs.dimensiones">
                  <span class="label">Dimensiones</span>
                  <span class="value">{{ specs.dimensiones }}</span>
                </div>
                <div class="spec-item" *ngIf="specs.peso_gramos">
                  <span class="label">Peso</span>
                  <span class="value">{{ specs.peso_gramos }}g</span>
                </div>
              </div>
            </div>

            <div class="actions">
              <button class="btn-primary" (click)="downloadModel(p.modelo_url)">
                <svg width="20" height="20" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4"></path></svg>
                Descargar Modelo 3D
              </button>
              
              <button class="btn-outline">
                <svg width="20" height="20" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" d="M14 10l-2 1m0 0l-2-1m2 1v2.5M20 7l-2 1m2-1l-2-1m2 1v2.5M14 4l-2-1-2 1M4 7l2-1M4 7l2 1M4 7v2.5M12 21l-2-1m2 1l2-1m-2 1v-2.5M6 18l-2-1v-2.5M18 18l2-1v-2.5"></path></svg>
                Ver en Realidad Aumentada
              </button>
            </div>
          </div>
        </div>
      } @else {
        <div class="loading-state">
          <div class="spinner"></div>
          <p>Recuperando pieza del archivo...</p>
        </div>
      }
    </div>
  `,
  styles: [`
    /* --- ESTRUCTURA GENERAL --- */
    :host {
      display: block;
      min-height: 100vh;
      background-color: var(--bg-main); /* VARIABLE */
      color: var(--text-main); /* VARIABLE */
      font-family: 'Inter', system-ui, sans-serif;
      transition: background-color 0.3s;
    }

    .detail-container {
      max-width: 1400px; 
      margin: 0 auto;
      padding: 40px 5%;
      animation: fadeIn 0.6s ease-out;
    }

    /* --- NAVEGACIÓN --- */
    .back-link {
      display: inline-flex;
      align-items: center;
      gap: 10px;
      margin-bottom: 40px;
      color: var(--text-muted); /* VARIABLE */
      text-decoration: none;
      font-weight: 500;
      transition: all 0.2s;
    }
    .back-link:hover { color: var(--primary); transform: translateX(-5px); }

    /* --- LAYOUT DIVIDIDO --- */
    .split-layout {
      display: grid;
      grid-template-columns: 1.5fr 1fr; 
      gap: 60px;
      align-items: start;
    }

    /* --- PANEL VISUAL (IZQUIERDA) --- */
    .visual-panel {
      background-color: var(--bg-card); /* VARIABLE (Cambia en modo claro/oscuro) */
      border-radius: 30px;
      overflow: hidden;
      aspect-ratio: 4/3; 
      position: relative;
      box-shadow: 0 20px 50px -10px var(--shadow-card); /* VARIABLE */
      border: 1px solid var(--border-color); /* VARIABLE */
    }

    .main-image {
      width: 100%;
      height: 100%;
      object-fit: contain;
      padding: 40px;
      transition: transform 0.5s;
    }

    .visual-panel:hover .main-image { transform: scale(1.05); }

    .viewer-badge {
      position: absolute;
      bottom: 25px;
      left: 50%;
      transform: translateX(-50%);
      background: var(--bg-nav); /* VARIABLE */
      color: var(--primary); /* VARIABLE */
      padding: 8px 20px;
      border-radius: 50px;
      font-size: 0.85rem;
      font-weight: 600;
      display: flex;
      align-items: center;
      gap: 8px;
      backdrop-filter: blur(8px);
      box-shadow: 0 4px 12px rgba(0,0,0,0.2);
    }

    .dot {
      width: 8px;
      height: 8px;
      background-color: #4ade80; 
      border-radius: 50%;
      box-shadow: 0 0 8px #4ade80;
    }

    /* --- PANEL INFO (DERECHA) --- */
    .info-panel {
      padding-top: 20px;
    }

    .category-pill {
      color: var(--primary);
      font-weight: 800;
      letter-spacing: 2px;
      text-transform: uppercase;
      font-size: 0.8rem;
      display: block;
      margin-bottom: 15px;
    }

    .title {
      font-size: 3.5rem;
      line-height: 1;
      font-weight: 800;
      color: var(--text-main); /* VARIABLE */
      margin: 0 0 20px 0;
      letter-spacing: -1px;
    }

    .date-badge {
      display: inline-block;
      background: var(--bg-input); /* VARIABLE */
      padding: 5px 12px;
      border-radius: 6px;
      font-size: 0.85rem;
      color: var(--text-muted); /* VARIABLE */
      margin-bottom: 30px;
    }

    .description {
      font-size: 1.15rem;
      color: var(--text-muted); /* VARIABLE */
      line-height: 1.7;
      margin-bottom: 40px;
      font-weight: 300;
    }

    .divider { height: 1px; background: var(--border-color); margin-bottom: 40px; }

    /* --- FICHA TÉCNICA --- */
    .specs-box {
      background: var(--bg-input); /* VARIABLE */
      border: 1px solid var(--border-color); /* VARIABLE */
      border-radius: 16px;
      padding: 25px;
      margin-bottom: 40px;
    }

    .specs-title {
      color: var(--text-main); /* VARIABLE */
      font-size: 1rem;
      margin: 0 0 20px 0;
      font-weight: 600;
    }

    .specs-grid {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(120px, 1fr));
      gap: 20px;
    }

    .label {
      display: block;
      font-size: 0.75rem;
      text-transform: uppercase;
      color: var(--text-muted); /* VARIABLE */
      font-weight: 700;
      margin-bottom: 5px;
      letter-spacing: 0.5px;
    }

    .value {
      font-size: 1rem;
      color: var(--text-main); /* VARIABLE */
      font-weight: 500;
    }

    /* --- BOTONES --- */
    .actions {
      display: flex;
      flex-direction: column;
      gap: 15px;
    }

    .btn-primary {
      background: var(--primary); 
      color: white;
      border: none;
      padding: 18px;
      border-radius: 12px;
      font-weight: 700;
      font-size: 1rem;
      cursor: pointer;
      transition: all 0.3s;
      display: flex;
      justify-content: center;
      align-items: center;
      gap: 10px;
    }
    .btn-primary:hover { 
      background: var(--primary-hover); 
      transform: translateY(-2px);
      box-shadow: 0 10px 25px rgba(99, 102, 241, 0.3);
    }

    .btn-outline {
      background: transparent;
      color: var(--text-main); /* VARIABLE */
      border: 1px solid var(--border-color);
      padding: 18px;
      border-radius: 12px;
      font-weight: 600;
      cursor: pointer;
      transition: all 0.3s;
      display: flex;
      justify-content: center;
      align-items: center;
      gap: 10px;
    }
    .btn-outline:hover { 
      border-color: var(--primary);
      color: var(--primary);
      background: var(--bg-input);
    }

    /* --- LOADING --- */
    .loading-state {
      height: 60vh;
      display: flex;
      flex-direction: column;
      justify-content: center;
      align-items: center;
      color: var(--text-muted);
      gap: 20px;
    }
    .spinner {
      width: 40px;
      height: 40px;
      border: 3px solid var(--border-color);
      border-top-color: var(--primary);
      border-radius: 50%;
      animation: spin 1s linear infinite;
    }

    @keyframes spin { to { transform: rotate(360deg); } }
    @keyframes fadeIn { from { opacity: 0; transform: translateY(20px); } to { opacity: 1; transform: translateY(0); } }

    /* RESPONSIVE */
    @media (max-width: 1000px) {
      .split-layout { grid-template-columns: 1fr; gap: 40px; }
      .visual-panel { aspect-ratio: 16/9; }
      .title { font-size: 2.5rem; }
    }
  `]
})
export class PieceDetailComponent implements OnInit {
  private route = inject(ActivatedRoute);
  private http = inject(HttpClient);
  private platformId = inject(PLATFORM_ID); 
  
  piece = signal<any>(null);

  ngOnInit() {
    if (isPlatformBrowser(this.platformId)) {
      const id = this.route.snapshot.paramMap.get('id');
      if (id) {
        this.http.get<any>(`${API_CONFIG.baseUrl}/piezas/${id}`)
          .subscribe({
            next: (data) => this.piece.set(data),
            error: (err) => console.error('Error cargando pieza:', err)
          });
      }
    }
  }

  downloadModel(url: string) {
    if (!url) return;
    window.open(url, '_blank');
  }
}