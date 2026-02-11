import { Component, signal, computed, inject, OnInit, PLATFORM_ID } from '@angular/core';
import { CommonModule, isPlatformBrowser } from '@angular/common';
import { HttpClient } from '@angular/common/http';
import { RouterLink, ActivatedRoute } from '@angular/router';

@Component({
  selector: 'app-publications',
  standalone: true,
  imports: [CommonModule, RouterLink],
  template: `
  <div class="layout-container">
    
    <aside class="sidebar">
      <div class="sidebar-sticky">
        <h2 class="sidebar-title">COLECCIONES</h2>
        
        <div class="category-nav">
          <div class="nav-line"></div>

          <button 
            class="nav-item" 
            [class.active]="selectedCategory() === 'all'"
            (click)="setCategory('all')">
            <div class="dot-indicator"></div>
            <span class="nav-text">TODO</span>
          </button>

          @for (cat of categories; track cat.id) {
            <button 
              class="nav-item" 
              [class.active]="selectedCategory() === cat.id"
              (click)="setCategory(cat.id)">
              <div class="dot-indicator"></div>
              <span class="nav-text">{{ cat.label }}</span>
            </button>
          }
        </div>
      </div>
    </aside>

    <main class="main-content">
      <header class="content-header">
        <div class="header-text">
          <h1>{{ getActiveLabel() }}</h1>
          <p class="subtitle">Explora nuestra colección digitalizada en 3D</p>
        </div>

        <div class="search-box">
          <div class="search-wrapper">
            <svg xmlns="http://www.w3.org/2000/svg" class="search-icon" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2">
              <path stroke-linecap="round" stroke-linejoin="round" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
            </svg>
            <input type="text" placeholder="Buscar pieza..." (input)="updateSearch($event)">
          </div>
        </div>
      </header>

      <div class="card-grid">
          @for (publication of filteredPublications(); track publication.id) {
          <article class="card">
            <div class="card-image-container">
              <img 
                [src]="publication.imagen_url || 'assets/img/placeholder.jpg'" 
                [alt]="publication.nombre"
                loading="lazy"
                onError="this.src='assets/img/placeholder.jpg'">
            </div>
            
            <div class="card-badge">
              {{ publication.modelo_url ? '✦ 3D' : 'Imagen' }}
            </div>
            
            <div class="card-content">
              <h3>{{ publication.nombre }}</h3>
              <p class="description-preview">{{ publication.descripcion }}</p>
              
              <a [routerLink]="['/pieza', publication.id]" class="btn-details">
                Ver Detalles
              </a>
            </div>
          </article>
        } @empty {
          <div class="no-results">
            <svg fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="1.5" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"></path></svg>
            <h3>Sin resultados</h3>
            <p>No hay piezas en esta categoría.</p>
          </div>
        }
      </div>
    </main>
  </div>
  `,
  styleUrl: './publications.component.css'
})
export class PublicationsComponent implements OnInit {
  private http = inject(HttpClient);
  private platformId = inject(PLATFORM_ID);
  private route = inject(ActivatedRoute);
  
  publications = signal<any[]>([]); 
  searchTerm = signal('');
  
  // Usamos 'any' para permitir 'all' (string) o IDs (number)
  selectedCategory = signal<string | number>('all'); 

  // CATEGORÍAS SEGÚN TU BASE DE DATOS (IDs Numéricos)
  categories = [
    { id: 1, label: 'Artes y Arqueología' },
    { id: 2, label: 'Textilería' },
    { id: 3, label: 'Gastronomía' },
    { id: 4, label: 'Joyería' }
  ];

  ngOnInit() {
    if (isPlatformBrowser(this.platformId)) {
      this.cargarDatos();
      
      // Capturar filtro si viene desde el Home (URL ?q=3)
      this.route.queryParams.subscribe(params => {
        if (params['q']) {
          // Convertimos a número porque la URL siempre devuelve string
          const catId = Number(params['q']);
          if (!isNaN(catId)) {
            this.selectedCategory.set(catId);
          }
        }
      });
    }
  }

  cargarDatos() {
    this.http.get<any[]>('http://localhost:4000/api/piezas')
      .subscribe({
        next: (data) => {
          this.publications.set(data);
        },
        error: (err) => console.error('Error cargando piezas:', err)
      });
  }

  setCategory(category: string | number) {
    this.selectedCategory.set(category);
  }

  getActiveLabel() {
    if (this.selectedCategory() === 'all') return 'Catálogo Completo';
    const cat = this.categories.find(c => c.id === this.selectedCategory());
    return cat ? cat.label : 'Colección';
  }

  filteredPublications = computed(() => {
    const term = this.searchTerm().toLowerCase();
    const currentCat = this.selectedCategory(); // ID numérico o 'all'

    return this.publications().filter(p => {
      // 1. Filtro de Texto (Buscador)
      const matchesSearch = p.nombre.toLowerCase().includes(term) || 
                            (p.descripcion && p.descripcion.toLowerCase().includes(term));
      
      // 2. Filtro de Categoría EXACTO por ID
      // Si es 'all', pasa. Si no, comparamos el ID de la BD con el seleccionado.
      const matchesCategory = currentCat === 'all' || p.categoria_id === currentCat;

      return matchesSearch && matchesCategory;
    });
  });

  updateSearch(event: Event) {
    const input = event.target as HTMLInputElement;
    this.searchTerm.set(input.value);
  }
}