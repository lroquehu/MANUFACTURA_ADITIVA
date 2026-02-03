import { Component } from '@angular/core';
import { CommonModule } from '@angular/common'; // Necesario para directivas como *ngFor

@Component({
  selector: 'app-publications',
  standalone: true,
  imports: [CommonModule], // Importa CommonModule para usar directivas de Angular
  template: `
    <h2>Nuestras Publicaciones</h2>
    <div class="card-container">
      <div class="card" *ngFor="let publication of publications">
        <h3>{{ publication.title }}</h3>
        <p>{{ publication.content }}</p>
        <small>Publicado el: {{ publication.date | date:'shortDate' }}</small>
      </div>
    </div>
  `,
  styles: [`
    .card-container {
      display: flex;
      flex-wrap: wrap;
      gap: 20px;
      justify-content: center;
      padding: 20px;
    }
    .card {
      border: 1px solid #ccc;
      border-radius: 8px;
      padding: 15px;
      width: 300px;
      box-shadow: 0 2px 5px rgba(0,0,0,0.1);
      background-color: #fff;
    }
    .card h3 {
      color: #333;
      margin-top: 0;
    }
    .card p {
      color: #666;
    }
    .card small {
      color: #999;
      font-size: 0.8em;
    }
  `]
})
export class PublicationsComponent {
  publications = [
    { title: 'Primera Publicación', content: 'Este es el contenido de la primera publicación.', date: new Date() },
    { title: 'Segunda Publicación', content: 'Aquí va el texto de la segunda publicación.', date: new Date() },
    { title: 'Noticia Importante', content: '¡No te pierdas nuestras últimas novedades!', date: new Date() },
  ];
}