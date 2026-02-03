import { Component, signal, computed } from '@angular/core';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-publications',
  standalone: true,
  imports: [CommonModule],
  template: `
    <div class="publications-container">
      <header class="hero-section">
        <h1 class="gradient-text">Explora el Contenido</h1>
        <p class="subtitle">Descubre las últimas actualizaciones y noticias de nuestra comunidad.</p>
        
        <div class="search-box">
          <input type="text" placeholder="Buscar publicaciones..." (input)="updateSearch($event)">
        </div>
      </header>

      <div class="card-grid-wrapper">
        <div class="card-grid">
          @for (publication of filteredPublications(); track publication.title) {
          <article class="card">
            <div class="card-badge">Nuevo</div>
            <div class="card-content">
              <h3>{{ publication.title }}</h3>
              <p>{{ publication.content }}</p>
              <div class="card-footer">
                <span class="date">{{ publication.date | date:'mediumDate' }}</span>
                <button class="btn-action" (click)="readMore(publication)">Leer más</button>
              </div>
            </div>
          </article>
        }
      </div>
    </div>
  `,
  styleUrl: './publications.component.css'
})
export class PublicationsComponent {
  publications = [
    { title: 'Primera Publicación', content: 'Este es el contenido de la primera publicación.', date: new Date() },
    { title: 'Segunda Publicación', content: 'Aquí va el texto de la segunda publicación.', date: new Date() },
    { title: 'Noticia Importante', content: '¡No te pierdas nuestras últimas novedades!', date: new Date() },
  ];

  searchTerm = signal('');

  filteredPublications = computed(() => {
    const term = this.searchTerm().toLowerCase();
    return this.publications.filter(p => 
      p.title.toLowerCase().includes(term) || 
      p.content.toLowerCase().includes(term)
    );
  });

  updateSearch(event: Event) {
    const input = event.target as HTMLInputElement;
    this.searchTerm.set(input.value);
  }

  readMore(publication: any) {
    alert(`📖 Leyendo: ${publication.title}\n\n${publication.content}`);
  }
}