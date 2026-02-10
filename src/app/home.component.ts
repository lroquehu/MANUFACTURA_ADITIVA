import { Component, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';

interface CategoryData {
  id: string;
  label: string;
  title: string;
  description: string;
  image: string;
  accentColor: string;
}

@Component({
  selector: 'app-home',
  standalone: true,
  imports: [CommonModule, RouterLink],
  template: `
    <div class="home-container" [style.--accent-color]="activeCategory().accentColor">
      
      <nav class="top-nav">
        <div class="brand">VITRINA<span class="brand-highlight">3D</span></div>
        <div class="nav-icons">
          <button class="icon-btn" aria-label="Inicio" routerLink="/">
            <svg width="24" height="24" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24"><path d="M3 9l9-7 9 7v11a2 2 0 01-2 2H5a2 2 0 01-2-2z"></path></svg>
          </button>
          
          <button class="icon-btn" aria-label="Usuario" routerLink="/admin">
            <svg width="24" height="24" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24"><path d="M20 21v-2a4 4 0 00-4-4H8a4 4 0 00-4 4v2"></path><circle cx="12" cy="7" r="4"></circle></svg>
          </button>
        </div>
      </nav>

      <main class="main-content">
        <div class="info-section">
          
          <div class="text-content">
            <h1 class="hero-title">
              {{ activeCategory().title }}
              <span class="outline-text">3D</span>
            </h1>
            <p class="hero-desc">{{ activeCategory().description }}</p>
            
            <a [routerLink]="['/publicaciones']" [queryParams]="{q: activeCategory().id}" class="cta-button">
              EXPLORAR COLECCIÓN
              <svg width="20" height="20" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" d="M17 8l4 4m0 0l-4 4m4-4H3"></path></svg>
            </a>
          </div>

          <div class="timeline-nav">
            <div class="timeline-line"></div>
            
            @for (cat of categories; track cat.id) {
              <div 
                class="timeline-item" 
                [class.active]="activeCategory().id === cat.id"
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
            <img 
              [src]="activeCategory().image" 
              [alt]="activeCategory().title" 
              class="hero-image"
              [class.animate-float]="true">
          </div>
        </div>
      </main>

    </div>
  `,
  styles: [`
    :host {
      display: block;
      --bg-dark: #050511;
      --text-white: #ffffff;
      --text-gray: #94a3b8;
      font-family: 'Inter', system-ui, sans-serif;
    }

    .home-container {
      background-color: var(--bg-dark);
      min-height: 100vh;
      color: var(--text-white);
      padding: 0 5%;
      display: flex;
      flex-direction: column;
      overflow: hidden;
      transition: --accent-color 0.5s ease;
    }

    /* --- NAV --- */
    .top-nav {
      display: flex;
      justify-content: space-between;
      align-items: center;
      padding: 30px 0;
      z-index: 10;
    }

    .brand {
      font-size: 1.5rem;
      font-weight: 800;
      letter-spacing: 1px;
    }
    .brand-highlight { color: var(--accent-color); }

    .icon-btn {
      background: none;
      border: none;
      color: var(--text-white);
      cursor: pointer;
      margin-left: 20px;
      transition: color 0.3s;
      padding: 5px; /* Área de click mejorada */
    }
    .icon-btn:hover { color: var(--accent-color); }

    /* --- LAYOUT PRINCIPAL --- */
    .main-content {
      display: grid;
      grid-template-columns: 1fr 1fr;
      flex: 1;
      align-items: center;
      gap: 40px;
    }

    /* --- TEXTO HERO --- */
    .hero-title {
      font-size: 4.5rem;
      line-height: 0.9;
      font-weight: 900;
      text-transform: uppercase;
      margin-bottom: 20px;
      position: relative;
    }

    .outline-text {
      color: transparent;
      -webkit-text-stroke: 2px var(--accent-color);
      display: block;
      font-size: 5rem;
      opacity: 0.8;
    }

    .hero-desc {
      color: var(--text-gray);
      font-size: 1.1rem;
      line-height: 1.6;
      max-width: 450px;
      margin-bottom: 40px;
      border-left: 3px solid var(--accent-color);
      padding-left: 20px;
    }

    .cta-button {
      display: inline-flex;
      align-items: center;
      gap: 10px;
      background: white;
      color: var(--bg-dark);
      padding: 12px 28px;
      border-radius: 30px;
      font-weight: 700;
      text-decoration: none;
      transition: transform 0.2s, box-shadow 0.2s;
    }
    .cta-button:hover {
      transform: translateY(-3px);
      box-shadow: 0 10px 20px rgba(255,255,255,0.2);
    }

    /* --- TIMELINE --- */
    .timeline-nav {
      margin-top: 60px;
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
      margin-bottom: 25px;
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
      background-color: var(--bg-dark);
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
      color: var(--text-white);
      font-size: 0.9rem;
      letter-spacing: 2px;
      text-transform: uppercase;
      padding: 8px 20px;
      border-radius: 20px;
      cursor: pointer;
      transition: all 0.3s;
    }

    .timeline-item.active .category-btn {
      border-color: var(--accent-color);
      background: rgba(255,255,255,0.05);
      font-weight: 700;
    }

    /* --- VISUAL --- */
    .visual-section {
      display: flex;
      justify-content: center;
      position: relative;
    }

    .image-wrapper {
      position: relative;
      width: 100%;
      max-width: 500px;
      aspect-ratio: 1/1;
      display: flex;
      align-items: center;
      justify-content: center;
    }

    .bg-circle {
      position: absolute;
      width: 80%;
      height: 80%;
      border-radius: 50%;
      background: radial-gradient(circle, var(--accent-color) 0%, transparent 70%);
      opacity: 0.2;
      filter: blur(40px);
      transition: background 0.5s ease;
    }

    .hero-image {
      width: 100%;
      height: auto;
      object-fit: contain;
      z-index: 2;
      filter: drop-shadow(0 20px 30px rgba(0,0,0,0.5));
      transition: transform 0.5s cubic-bezier(0.34, 1.56, 0.64, 1);
    }

    .animate-float {
      animation: float 6s ease-in-out infinite;
    }

    @keyframes float {
      0%, 100% { transform: translateY(0); }
      50% { transform: translateY(-20px); }
    }

    /* RESPONSIVE */
    @media (max-width: 900px) {
      .main-content {
        grid-template-columns: 1fr;
        text-align: center;
      }
      .info-section { order: 2; }
      .visual-section { order: 1; }
      .timeline-nav {
        display: flex;
        flex-direction: row;
        overflow-x: auto;
        padding: 20px 0;
        gap: 15px;
        justify-content: center;
      }
      .timeline-line { display: none; }
      .timeline-item { margin-bottom: 0; flex-direction: column; gap: 10px; }
      .dot-wrapper { margin-right: 0; }
      .timeline-item.active { transform: translateY(-5px); }
      .hero-desc { margin: 0 auto 30px auto; border: none; padding: 0; }
    }
  `]
})
export class HomeComponent {
  categories: CategoryData[] = [
    {
      id: 'petroglifo',
      label: 'PETROGLIFO',
      title: 'ARTE RUPESTRE',
      description: 'Testimonios grabados en piedra que narran la cosmovisión de los antiguos pobladores de Tacna.',
      image: 'https://upload.wikimedia.org/wikipedia/commons/thumb/a/a2/Petroglyphs_1.jpg/800px-Petroglyphs_1.jpg',
      accentColor: '#fb923c'
    },
    {
      id: 'textil',
      label: 'TEXTIL',
      title: 'TEJIDO ANDINO',
      description: 'Técnicas ancestrales de hilado y tejido que representan la identidad cultural y el dominio del color.',
      image: 'https://images.unsplash.com/photo-1528696892704-5e65f8df0734?q=80&w=800&auto=format&fit=crop',
      accentColor: '#f472b6'
    },
    {
      id: 'gastronomia',
      label: 'ALIMENTOS',
      title: 'GASTRONOMÍA',
      description: 'Innovación en alimentos funcionales y preservación de recetas tradicionales con tecnología 3D.',
      image: 'https://images.unsplash.com/photo-1563729784474-d77dbb933a9e?q=80&w=800&auto=format&fit=crop',
      accentColor: '#818cf8'
    },
    {
      id: 'joyeria',
      label: 'JOYA',
      title: 'ORFEBRERÍA',
      description: 'Diseños intrincados inspirados en la iconografía local, fusionando metalurgia tradicional y moderna.',
      image: 'https://images.unsplash.com/photo-1515562141207-7a88fb7ce338?q=80&w=800&auto=format&fit=crop',
      accentColor: '#fbbf24'
    }
  ];

  activeCategory = signal<CategoryData>(this.categories[2]);

  selectCategory(cat: CategoryData) {
    this.activeCategory.set(cat);
  }
}