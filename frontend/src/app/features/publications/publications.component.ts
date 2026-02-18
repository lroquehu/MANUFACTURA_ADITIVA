import { Component, signal, computed, inject, OnInit, PLATFORM_ID, CUSTOM_ELEMENTS_SCHEMA, effect } from '@angular/core';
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
export class PublicationsComponent implements OnInit {
  private http = inject(HttpClient);
  private platformId = inject(PLATFORM_ID);
  private route = inject(ActivatedRoute);
  private router = inject(Router);
  private iotService = inject(IotService);
  
  publications = signal<any[]>([]); 
  searchTerm = signal('');
  selectedCategory = signal<string | number>('all'); 
  categories = signal<any[]>([]); // Ahora es una señal reactiva vacía al inicio

  constructor() {
    // Reaccionamos automáticamente cuando se toca una pieza física
    effect(() => {
      const idPiezaTocada = this.iotService.ultimoToque();
      if (idPiezaTocada) {
        this.router.navigate(['/pieza', idPiezaTocada]);
      }
    });
  }

  ngOnInit() {
    if (isPlatformBrowser(this.platformId)) {
      this.iotService.connect(); // Iniciamos la escucha del WebSocket
      this.cargarCategorias(); // Cargamos las categorías primero
      this.cargarDatos();
      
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
  }

  getActiveLabel() {
    if (this.selectedCategory() === 'all') return 'Catálogo Completo';
    const cat = this.categories().find(c => c.id === this.selectedCategory());
    return cat ? cat.label : 'Colección';
  }

  filteredPublications = computed(() => {
    const term = this.searchTerm().toLowerCase();
    const currentCat = this.selectedCategory(); 

    return this.publications().filter(p => {
      const matchesSearch = p.nombre.toLowerCase().includes(term) || (p.descripcion && p.descripcion.toLowerCase().includes(term));
      
      const matchesCategory = currentCat === 'all' || p.categoria_id === currentCat;

      return matchesSearch && matchesCategory;
    });
  });

  updateSearch(event: Event) {
    const input = event.target as HTMLInputElement;
    this.searchTerm.set(input.value);
  }
}