import { Component, signal, computed, inject, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { HttpClient } from '@angular/common/http';
// FALTA ESTA LÍNEA IMPORTANTE:
import { RouterLink } from '@angular/router'; 

@Component({
  selector: 'app-publications',
  standalone: true,
  imports: [CommonModule, RouterLink], // Ahora sí funcionará
  template: `
  <div class="publications-container">
    
    <header class="hero-section">
      <h1 class="gradient-text">Vitrina Cultural Tacna</h1>
      
      <div class="search-box">
          <div class="search-wrapper">
            <svg xmlns="http://www.w3.org/2000/svg" class="search-icon" viewBox="0 0 20 20" fill="currentColor">
              <path fill-rule="evenodd" d="M8 4a4 4 0 100 8 4 4 0 000-8zM2 8a6 6 0 1110.89 3.476l4.817 4.817a1 1 0 01-1.414 1.414l-4.816-4.816A6 6 0 012 8z" clip-rule="evenodd" />
            </svg>
            
            <input 
              type="text" 
              placeholder="Buscar pieza por nombre..." (input)="updateSearch($event)">
          </div>
        </div>
    </header>

    <div class="card-grid-wrapper">
      <div class="card-grid">
         @for (publication of filteredPublications(); track publication.id) {
        <article class="card">
          <div class="card-image-container">
            <img 
              [src]="publication.imagen_url || 'assets/img/placeholder.jpg'" 
              [alt]="publication.nombre"
              onError="this.src='assets/img/placeholder.jpg'">
          </div>
          
          <div class="card-badge">Pieza</div>
          
          <div class="card-content">
            <h3>{{ publication.nombre }}</h3>
            <p class="description-preview">{{ publication.descripcion }}</p>
            
            <div class="card-footer">
              <span class="date">{{ publication.creado_en | date:'mediumDate' }}</span>
              <button class="btn-action" [routerLink]="['/pieza', publication.id]">
                Ver Detalles
              </button>
            </div>
          </div>
        </article>
      } @empty {
        <p class="no-results">No encontramos piezas con ese nombre.</p>
      }
    </div>
  </div>
  </div>
`,
  styleUrl: './publications.component.css'
})
export class PublicationsComponent implements OnInit {
  private http = inject(HttpClient); 
  
  publications = signal<any[]>([]); 
  searchTerm = signal('');

  ngOnInit() {
    this.cargarDatos();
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

  filteredPublications = computed(() => {
    const term = this.searchTerm().toLowerCase();
    return this.publications().filter(p => 
      p.nombre.toLowerCase().includes(term) || 
      (p.descripcion && p.descripcion.toLowerCase().includes(term))
    );
  });

  updateSearch(event: Event) {
    const input = event.target as HTMLInputElement;
    this.searchTerm.set(input.value);
  }
}