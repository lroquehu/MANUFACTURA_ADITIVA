import { Component, signal, computed, inject, OnInit, OnDestroy, PLATFORM_ID, CUSTOM_ELEMENTS_SCHEMA, effect, HostListener } from '@angular/core';
import { CommonModule, isPlatformBrowser } from '@angular/common';
import { HttpClient } from '@angular/common/http';
import { RouterLink, ActivatedRoute, Router } from '@angular/router';
import { API_CONFIG } from '../../core/services/api.config';
import { IotService } from '../../core/services/iot.service';

@Component({
  selector: 'app-publications',
  standalone: true,
  imports: [CommonModule, RouterLink],
  schemas: [CUSTOM_ELEMENTS_SCHEMA],
  templateUrl: './publications.component.html',
  styleUrl: './publications.component.css'
})
export class PublicationsComponent implements OnInit, OnDestroy {
  private http = inject(HttpClient);
  private platformId = inject(PLATFORM_ID);
  private route = inject(ActivatedRoute);
  private router = inject(Router);
  private iotService = inject(IotService);
  
  publications = signal<any[]>([]); 
  searchTerm = signal('');
  selectedCategory = signal<string | number>('all'); 
  categories = signal<any[]>([]); // Ahora es una señal reactiva vacía al inicio
  showBackToTop = signal(false);

  constructor() {
    // Reaccionamos automáticamente cuando se toca una pieza física
    effect(() => {
      const idPiezaTocada = this.iotService.ultimoToque();
      if (idPiezaTocada) {
        this.router.navigate(['/pieza', idPiezaTocada]);
      }
    });

    // Reacciona al cambio de categoría para cambiar la sombra del navbar flotante
    effect(() => {
      const catInfo = this.activeCategoryInfo();
      if (catInfo && isPlatformBrowser(this.platformId)) {
        let baseColor = catInfo.color;
        
        // Si estamos en "TODO", el color que llega es 'var(--text-main)', 
        // usamos el color por defecto (#818cf8) para la sombra.
        if (baseColor === 'var(--text-main)') {
           baseColor = '#818cf8'; 
        }
        
        if (baseColor.startsWith('#')) {
          document.documentElement.style.setProperty('--nav-shadow', `${baseColor}66`);
          document.documentElement.style.setProperty('--nav-shadow-light', `${baseColor}33`);
        }
      }
    });
  }

  ngOnInit() {
    if (isPlatformBrowser(this.platformId)) {
      this.iotService.connect(); // Iniciamos la escucha del WebSocket
      this.cargarCategorias(); // Cargamos las categorías primero
      this.cargarDatos();
      
      // 1. Recuperar categoría de la sesión (para cuando vuelves de ver una pieza)
      const savedCategory = sessionStorage.getItem('selectedCategory');
      if (savedCategory) {
        this.selectedCategory.set(savedCategory === 'all' ? 'all' : Number(savedCategory));
      }

      // 2. Si hay parámetro en URL, tiene prioridad (ej: enlace compartido)
      this.route.queryParams.subscribe(params => {
        if (params['q']) {
          const catId = Number(params['q']);
          if (!isNaN(catId)) {
            this.selectedCategory.set(catId);
          }
        }
      });
    }
  }

  ngOnDestroy() {
    if (isPlatformBrowser(this.platformId)) {
      document.documentElement.style.removeProperty('--nav-shadow');
      document.documentElement.style.removeProperty('--nav-shadow-light');
    }
  }

  cargarCategorias() {
    this.http.get<any[]>(`${API_CONFIG.baseUrl}/categorias`)
      .subscribe({
        next: (data) => this.categories.set(data),
        error: (err) => console.error('Error cargando categorías:', err)
      });
  }

  cargarDatos() {
    this.http.get<any[]>(`${API_CONFIG.baseUrl}/piezas`)
      .subscribe({
        next: (data) => {
          this.publications.set(data);
        },
        error: (err) => console.error('Error cargando piezas:', err)
      });
  }

  setCategory(category: string | number) {
    this.selectedCategory.set(category);
    
    if (isPlatformBrowser(this.platformId)) {
      // Scroll suave hacia arriba al cambiar de categoría
      window.scrollTo({ top: 0, behavior: 'instant' }); // Instantáneo para que no maree al cambiar contenido

      // Guardar en sesión para persistencia
      sessionStorage.setItem('selectedCategory', String(category));

      // Actualizar URL para reflejar el estado (opcional, pero útil para el historial)
      this.router.navigate([], {
        queryParams: { q: category === 'all' ? null : category },
        queryParamsHandling: 'merge'
      });
    }
  }

  // Computamos la información de la categoría activa para la UI
  activeCategoryInfo = computed(() => {
    const catId = this.selectedCategory();
    const foundCat = this.categories().find(c => c.id === catId);
    
    return foundCat 
      ? { label: foundCat.label, color: foundCat.color }
      : { label: 'CATÁLOGO DIGITAL', color: 'var(--text-main)' }; // Default
  });

  filteredPublications = computed(() => {
    const term = this.searchTerm().toLowerCase();
    const currentCat = this.selectedCategory(); 

    return this.publications().filter(p => {
      const matchesSearch = p.nombre.toLowerCase().includes(term) || (p.descripcion && p.descripcion.toLowerCase().includes(term));
      const matchesCategory = currentCat === 'all' || p.categoria_id === currentCat;
      
      if (matchesCategory) {
        const cat = this.categories().find(c => c.id === p.categoria_id);
        if (cat) {
          p.categoria_nombre = cat.label;
          p.categoria_color = cat.color;
        }
      }

      return matchesSearch && matchesCategory;
    });
  });

  featuredPublication = computed(() => {
    const pubs = this.filteredPublications();
    // Prioritize pieces with 3D models for the impressive hero
    const withModel = pubs.find(p => p.modelo_url);
    return withModel || (pubs.length > 0 ? pubs[0] : null);
  });

  getPublicationsByCategory(categoryId: number | string) {
    return this.publications().filter(p => p.categoria_id === categoryId).map(p => {
        const cat = this.categories().find(c => c.id === categoryId);
        if (cat) {
          p.categoria_nombre = cat.label;
          p.categoria_color = cat.color;
        }
        return p;
    });
  }

  updateSearch(event: Event) {
    const input = event.target as HTMLInputElement;
    this.searchTerm.set(input.value);
  }

  @HostListener('window:scroll')
  onWindowScroll() {
    if (isPlatformBrowser(this.platformId)) {
      this.showBackToTop.set(window.scrollY > 400);
    }
  }

  scrollToTop() {
    if (isPlatformBrowser(this.platformId)) {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  }

  highlightMatch(text: string): string {
    const term = this.searchTerm();
    if (!term || term.length < 1) return text;
    
    // Escapar caracteres especiales para evitar errores en Regex
    const cleanTerm = term.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    const regex = new RegExp(`(${cleanTerm})`, 'gi');
    return text.replace(regex, '<span class="highlight">$1</span>');
  }

  // --- EFECTO TILT 3D ---
  handleTilt(event: MouseEvent) {
    const card = event.currentTarget as HTMLElement;
    const rect = card.getBoundingClientRect();
    
    // Coordenadas relativas dentro de la tarjeta
    const x = event.clientX - rect.left;
    const y = event.clientY - rect.top;
    
    const centerX = rect.width / 2;
    const centerY = rect.height / 2;
    
    // Intensidad de la rotación (grados)
    const maxRotate = 10;
    
    // Calcular rotación (Invertimos Y para que se sienta natural)
    const rotateX = ((y - centerY) / centerY) * -maxRotate; 
    const rotateY = ((x - centerX) / centerX) * maxRotate;

    // Variables CSS para la rotación y la posición del brillo
    card.style.setProperty('--rx', `${rotateX}deg`);
    card.style.setProperty('--ry', `${rotateY}deg`);
    card.style.setProperty('--mx', `${(x / rect.width) * 100}%`);
    card.style.setProperty('--my', `${(y / rect.height) * 100}%`);
  }

  resetTilt(event: MouseEvent) {
    const card = event.currentTarget as HTMLElement;
    // Reseteamos a la posición original
    card.style.setProperty('--rx', `0deg`);
    card.style.setProperty('--ry', `0deg`);
  }
}