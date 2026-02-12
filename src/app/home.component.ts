import { Component, signal, inject, OnInit, PLATFORM_ID, CUSTOM_ELEMENTS_SCHEMA } from '@angular/core';
import { CommonModule, isPlatformBrowser } from '@angular/common';
import { RouterLink } from '@angular/router';
import { HttpClient } from '@angular/common/http';
import { API_CONFIG } from './api.config';

interface CategoryData {
  id: number;
  label: string;
  title: string;
  description: string;
  image: string;
  model?: string;
  accentColor: string;
}

@Component({
  selector: 'app-home',
  standalone: true,
  imports: [CommonModule, RouterLink],
  schemas: [CUSTOM_ELEMENTS_SCHEMA],
  template: `
    <div class="home-container" [style.--accent-color]="activeCategory()?.accentColor || '#818cf8'">

      <main class="main-content" *ngIf="activeCategory(); else loading">
        <div class="info-section">
          
          <div class="text-content">
            <h1 class="hero-title">
              {{ activeCategory()!.title }}
              <span class="outline-text">3D</span>
            </h1>
            <p class="hero-desc">{{ activeCategory()!.description }}</p>
            
            <a [routerLink]="['/publicaciones']" [queryParams]="{q: activeCategory()!.id}" class="cta-button">
              EXPLORAR COLECCIÓN
              <svg width="20" height="20" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" d="M17 8l4 4m0 0l-4 4m4-4H3"></path></svg>
            </a>
          </div>

          <div class="timeline-nav">
            <div class="timeline-line"></div>
            
            @for (cat of categories(); track cat.id) {
              <div 
                class="timeline-item" 
                [class.active]="activeCategory()!.id === cat.id"
                (click)="selectCategory(cat)">
                
                <div class="dot-wrapper">
                  <div class="dot"></div>
                </div>
                
                <button class="category-btn">
                  {{ cat.label }}
                </button>
              </div>
            }
          </div>
        </div>

        <div class="visual-section">
          <div class="image-wrapper">
            <div class="bg-circle"></div>
            
            @if (activeCategory()!.model) {
              <model-viewer
                [src]="activeCategory()!.model"
                class="hero-3d"
                camera-controls
                disable-zoom
                auto-rotate
                shadow-intensity="1"
                camera-orbit="45deg 55deg auto"
                min-camera-orbit="auto auto auto"
                max-camera-orbit="auto auto auto"
                field-of-view="30deg"
                environment-image="neutral"
                interaction-prompt="none"
                alt="Modelo 3D destacado">
              </model-viewer>
            } @else {
              <img 
                [src]="activeCategory()!.image" 
                [alt]="activeCategory()!.title" 
                class="hero-image"
                [class.animate-float]="true">
            }

          </div>
        </div>
      </main>

      <ng-template #loading>
        <div class="loading-screen">
          <div class="spinner"></div>
          <p>Cargando Vitrina 3D...</p>
        </div>
      </ng-template>

    </div>
  `,
  styles: [`
    :host {
      display: block;
      /* Variables dinámicas */
      --bg-dark: var(--bg-main);
      --text-white: var(--text-main);
      --text-gray: var(--text-muted);
      font-family: 'Inter', system-ui, sans-serif;
    }

    .home-container {
      background-color: var(--bg-main);
      min-height: calc(100vh - 80px); /* Ajuste para evitar scroll innecesario */
      color: var(--text-main);
      padding: 0 5%;
      display: flex;
      flex-direction: column;
      overflow: hidden;
      transition: --accent-color 0.5s ease, background-color 0.3s;
    }

    .main-content {
      display: grid;
      grid-template-columns: 1fr 1fr;
      flex: 1;
      align-items: center;
      gap: 40px;
      height: 100%; 
      animation: fadeIn 0.8s ease-out;
    }

    /* --- TEXTO HERO --- */
    .hero-title {
      font-size: 3.5rem;
      line-height: 0.9;
      font-weight: 900;
      text-transform: uppercase;
      margin-bottom: 20px;
      color: var(--text-main);
    }

    .outline-text {
      color: transparent;
      -webkit-text-stroke: 2px var(--accent-color);
      display: block;
      font-size: 4.5rem;
      opacity: 0.8;
      transition: -webkit-text-stroke 0.5s;
    }

    .hero-desc {
      color: var(--text-gray);
      font-size: 1rem;
      line-height: 1.6;
      max-width: 450px;
      margin-bottom: 30px;
      border-left: 3px solid var(--accent-color);
      padding-left: 20px;
      transition: border-color 0.5s;
    }

    .cta-button {
      display: inline-flex;
      align-items: center;
      gap: 10px;
      background: var(--text-main); 
      color: var(--bg-main);
      padding: 12px 28px;
      border-radius: 30px;
      font-weight: 700;
      text-decoration: none;
      transition: transform 0.2s, box-shadow 0.2s;
    }
    .cta-button:hover {
      transform: translateY(-3px);
      box-shadow: 0 10px 20px rgba(0,0,0,0.2);
    }

    /* --- TIMELINE --- */
    .timeline-nav {
      margin-top: 40px;
      position: relative;
      padding-left: 20px;
    }

    .timeline-line {
      position: absolute;
      left: 6px;
      top: 15px;
      bottom: 15px;
      width: 2px;
      background: linear-gradient(to bottom, transparent, var(--text-gray), transparent);
    }

    .timeline-item {
      display: flex;
      align-items: center;
      margin-bottom: 20px;
      cursor: pointer;
      opacity: 0.5;
      transition: all 0.3s ease;
    }

    .timeline-item:hover { opacity: 0.8; }
    .timeline-item.active { opacity: 1; transform: translateX(10px); }

    .dot-wrapper {
      position: relative;
      width: 14px;
      display: flex;
      justify-content: center;
      margin-right: 25px;
      z-index: 2;
    }

    .dot {
      width: 10px;
      height: 10px;
      background-color: var(--bg-main);
      border: 2px solid var(--text-gray);
      border-radius: 50%;
      transition: all 0.3s;
    }

    .timeline-item.active .dot {
      background-color: var(--accent-color);
      border-color: var(--accent-color);
      box-shadow: 0 0 15px var(--accent-color);
      transform: scale(1.3);
    }

    .category-btn {
      background: transparent;
      border: 1px solid transparent;
      color: var(--text-main);
      font-size: 0.85rem;
      letter-spacing: 2px;
      text-transform: uppercase;
      padding: 8px 15px;
      border-radius: 20px;
      cursor: pointer;
      transition: all 0.3s;
    }

    .timeline-item.active .category-btn {
      border-color: var(--accent-color);
      background: var(--bg-input); 
      font-weight: 700;
    }

    /* --- VISUAL --- */
    .visual-section {
      display: flex;
      justify-content: center;
      position: relative;
      height: 60vh;
      width: 100%;
    }

    .image-wrapper {
      position: relative;
      width: 100%;
      height: 100%;
      display: flex;
      align-items: center;
      justify-content: center;
    }

    .bg-circle {
      position: absolute;
      width: 500px;
      height: 500px;
      border-radius: 50%;
      background: radial-gradient(circle, var(--accent-color) 0%, transparent 70%);
      opacity: 0.20;
      filter: blur(60px);
      transition: background 0.5s ease;
      z-index: 0;
    }

    /* --- CORRECCIÓN DEFINITIVA DE LA LÍNEA NEGRA --- */
    .hero-3d {
      width: 100%;
      height: 100%;
      z-index: 2;
      --poster-color: transparent;
      /* Eliminar cualquier borde o outline por defecto */
      outline: none !important;
      border: none !important;
      box-shadow: none !important;
    }
    
    /* Regla global para el componente web para asegurar que no tenga foco visible */
    model-viewer {
      outline: none !important;
      border: none !important;
      --progress-bar-height: 0px; /* Ocultar barra de carga si causa líneas */
    }

    model-viewer:focus, 
    model-viewer:focus-visible, 
    model-viewer:active,
    model-viewer:target {
      outline: none !important;
      border: none !important;
      box-shadow: none !important;
    }

    .hero-image {
      width: 100%;
      max-width: 500px;
      height: auto;
      object-fit: contain;
      z-index: 2;
      filter: drop-shadow(0 20px 30px rgba(0,0,0,0.3));
    }

    .animate-float {
      animation: float 6s ease-in-out infinite;
    }

    .loading-screen {
      height: 100vh;
      display: flex;
      flex-direction: column;
      align-items: center;
      justify-content: center;
      color: var(--text-gray);
    }
    .spinner {
      width: 40px;
      height: 40px;
      border: 3px solid rgba(255,255,255,0.1);
      border-top-color: #818cf8;
      border-radius: 50%;
      animation: spin 1s linear infinite;
      margin-bottom: 20px;
    }

    @keyframes spin { to { transform: rotate(360deg); } }
    @keyframes float {
      0%, 100% { transform: translateY(0); }
      50% { transform: translateY(-20px); }
    }
    @keyframes fadeIn { from { opacity: 0; } to { opacity: 1; } }

    /* RESPONSIVE */
    @media (max-width: 1100px) {
       .main-content {
        grid-template-columns: 1fr;
        height: auto;
        padding: 40px 0;
       }
       .visual-section {
         height: 400px;
       }
       .bg-circle { width: 300px; height: 300px; }
       
       .info-section { 
         order: 2; 
         text-align: center;
         display: flex;
         flex-direction: column;
         align-items: center;
       }
       .visual-section { order: 1; }
       .hero-desc { border-left: none; padding-left: 0; margin: 0 auto 30px; }
       .timeline-nav {
         display: flex;
         flex-wrap: wrap;
         justify-content: center;
         padding-left: 0;
         gap: 10px;
       }
       .timeline-line, .dot-wrapper { display: none; }
    }
  `]
})
export class HomeComponent implements OnInit {
  private http = inject(HttpClient);
  private platformId = inject(PLATFORM_ID);

  categories = signal<CategoryData[]>([]);
  activeCategory = signal<CategoryData | undefined>(undefined);

  ngOnInit() {
    if (isPlatformBrowser(this.platformId)) {
      this.fetchCategories();
    }
  }

  fetchCategories() {
    this.http.get<CategoryData[]>(`${API_CONFIG.baseUrl}/categorias/home`)
      .subscribe({
        next: (data) => {
          if (data && data.length > 0) {
            this.categories.set(data);
            this.activeCategory.set(data[0]); 
          }
        },
        error: (err) => console.error('Error cargando categorías:', err)
      });
  }

  selectCategory(cat: CategoryData) {
    this.activeCategory.set(cat);
  }
}