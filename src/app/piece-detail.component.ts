import { Component, inject, signal, OnInit, CUSTOM_ELEMENTS_SCHEMA } from '@angular/core';import { CommonModule } from '@angular/common';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { HttpClient } from '@angular/common/http';

@Component({
  selector: 'app-piece-detail',
  standalone: true,
  imports: [CommonModule, RouterLink],
  schemas: [CUSTOM_ELEMENTS_SCHEMA],
  template: `
    <div class="detail-container" *ngIf="piece(); else loading">
      
      <a routerLink="/publicaciones" class="back-link">
        ← Volver al catálogo
      </a>

      <div class="split-layout">
        <div class="visual-panel">
        <model-viewer 
          *ngIf="piece().modelo_url"
          [src]="piece().modelo_url" 
          alt="Modelo 3D de la pieza"
          auto-rotate
          camera-controls
          ar
          shadow-intensity="1"
          style="width: 100%; height: 100%; background-color: #f1f5f9;">
          
          <div slot="progress-bar">Cargando 3D...</div>
        </model-viewer>

        <img 
          *ngIf="!piece().modelo_url"
          [src]="piece().imagen_url || 'assets/img/placeholder.jpg'" 
          [alt]="piece().nombre" 
          class="main-image"
          onError="this.src='assets/img/placeholder.jpg'">

        <div class="viewer-badge">
          {{ piece().modelo_url ? 'Interactivo 3D' : 'Vista Previa' }}
        </div>
      </div>

        <div class="info-panel">
          <span class="category-pill">Catálogo 00{{ piece().id }}</span>
          
          <h1 class="title">{{ piece().nombre }}</h1>
          <p class="description">{{ piece().descripcion }}</p>

          <div class="divider"></div>

          <div class="specs-grid" *ngIf="piece().detalles_tecnicos as specs">
            <div class="spec-item" *ngIf="specs.material">
              <span class="label">Material</span>
              <span class="value">{{ specs.material }}</span>
            </div>
            <div class="spec-item" *ngIf="specs.dimensiones || specs.escala">
              <span class="label">Dimensiones</span>
              <span class="value">{{ specs.dimensiones || specs.escala }}</span>
            </div>
            <div class="spec-item" *ngIf="specs.peso_gramos">
              <span class="label">Peso</span>
              <span class="value">{{ specs.peso_gramos }}g</span>
            </div>
            <div class="spec-item" *ngIf="specs.tiempo_impresion">
              <span class="label">Tiempo Impresión</span>
              <span class="value">{{ specs.tiempo_impresion }}</span>
            </div>
            </div>

          <div class="actions">
            <button class="btn-primary">Descargar Modelo 3D</button>
            <button class="btn-outline">Ver en Realidad Aumentada</button>
          </div>
        </div>
      </div>

    </div>

    <ng-template #loading>
      <div class="loading-state">Cargando información de la pieza...</div>
    </ng-template>
  `,
  styles: [`
    .detail-container {
      max-width: 1200px;
      margin: 0 auto;
      padding: 40px 20px;
      animation: fadeIn 0.5s ease;
    }

    .back-link {
      display: inline-block;
      margin-bottom: 30px;
      color: #64748b;
      text-decoration: none;
      font-weight: 500;
      transition: color 0.2s;
    }
    .back-link:hover { color: #0f766e; }

    /* LAYOUT DIVIDIDO (Como tu referencia) */
    .split-layout {
      display: grid;
      grid-template-columns: 1.2fr 1fr; /* Imagen un poco más grande */
      gap: 60px;
      align-items: start;
    }

    /* IZQUIERDA */
    .visual-panel {
      background-color: #f1f5f9;
      border-radius: 20px;
      overflow: hidden;
      aspect-ratio: 4/3;
      position: relative;
      box-shadow: inset 0 0 40px rgba(0,0,0,0.05);
    }

    .main-image {
      width: 100%;
      height: 100%;
      object-fit: cover; /* Se adapta sin deformarse */
      transition: transform 0.5s;
    }

    .visual-panel:hover .main-image {
      transform: scale(1.05);
    }

    .viewer-badge {
      position: absolute;
      bottom: 20px;
      right: 20px;
      background: rgba(0,0,0,0.7);
      color: white;
      padding: 5px 15px;
      border-radius: 20px;
      font-size: 0.8rem;
    }

    /* DERECHA */
    .title {
      font-size: 3rem;
      line-height: 1;
      color: #1e293b;
      margin: 10px 0 20px;
      font-family: 'Inter Tight', sans-serif;
    }

    .category-pill {
      color: #0f766e;
      font-weight: 700;
      letter-spacing: 1px;
      text-transform: uppercase;
      font-size: 0.85rem;
    }

    .description {
      font-size: 1.1rem;
      color: #475569;
      line-height: 1.6;
      margin-bottom: 30px;
    }

    .divider { height: 1px; background: #e2e8f0; margin-bottom: 30px; }

    /* FICHA TÉCNICA */
    .specs-grid {
      display: grid;
      grid-template-columns: repeat(2, 1fr);
      gap: 20px;
      margin-bottom: 40px;
    }

    .label {
      display: block;
      font-size: 0.8rem;
      text-transform: uppercase;
      color: #94a3b8;
      font-weight: 600;
      margin-bottom: 4px;
    }

    .value {
      font-size: 1.1rem;
      color: #1e293b;
      font-weight: 500;
    }

    .actions {
      display: flex;
      gap: 15px;
    }

    .btn-primary {
      background: #0f766e;
      color: white;
      border: none;
      padding: 15px 30px;
      border-radius: 12px;
      font-weight: 600;
      cursor: pointer;
      flex: 1;
      transition: background 0.2s;
    }
    .btn-primary:hover { background: #0d9488; }

    .btn-outline {
      background: transparent;
      color: #0f766e;
      border: 2px solid #0f766e;
      padding: 15px 30px;
      border-radius: 12px;
      font-weight: 600;
      cursor: pointer;
      transition: all 0.2s;
    }
    .btn-outline:hover { background: #f0fdfa; }

    @keyframes fadeIn { from { opacity: 0; transform: translateY(10px); } to { opacity: 1; transform: translateY(0); } }

    @media (max-width: 900px) {
      .split-layout { grid-template-columns: 1fr; }
    }
  `]
})
export class PieceDetailComponent implements OnInit {
  private route = inject(ActivatedRoute);
  private http = inject(HttpClient);
  
  piece = signal<any>(null);

  ngOnInit() {
    const id = this.route.snapshot.paramMap.get('id');
    if (id) {
      this.http.get<any>(`http://localhost:4000/api/piezas/${id}`)
        .subscribe({
          next: (data) => this.piece.set(data),
          error: (err) => console.error('Error:', err)
        });
    }
  }
}