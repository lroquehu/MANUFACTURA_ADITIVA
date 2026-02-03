import { Component, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';

@Component({
  selector: 'app-home',
  standalone: true,
  imports: [CommonModule, RouterLink],
  template: `
    <div class="hero-container">
      <h1 class="gradient-text">{{ welcomeMessage() }}</h1>
      <p class="subtitle">Estás explorando una plataforma moderna construida con las últimas tecnologías de Angular.</p>
      <div class="actions">
        <button class="btn-primary" routerLink="/publicaciones">Explorar Publicaciones</button>
      </div>
    </div>

    <section class="features-grid">
      <div class="feature-card">
        <span class="icon">🚀</span>
        <h3>Rendimiento</h3>
        <p>Optimizado con Signals para una reactividad ultra rápida.</p>
      </div>
      <div class="feature-card">
        <span class="icon">🛡️</span>
        <h3>Seguridad</h3>
        <p>Módulo de administración protegido para gestión de contenido.</p>
      </div>
      <div class="feature-card">
        <span class="icon">📱</span>
        <h3>Responsive</h3>
        <p>Diseño adaptado a cualquier dispositivo y tamaño de pantalla.</p>
      </div>
    </section>
  `,
  styles: [`
    .hero-container {
      text-align: center;
      padding: 60px 20px;
      animation: fadeIn 0.8s ease-out;
    }
    .gradient-text {
      font-size: 4rem;
      font-weight: 800;
      background: linear-gradient(to right, #1e293b, #0f766e);
      -webkit-background-clip: text;
      -webkit-text-fill-color: transparent;
      margin-bottom: 1rem;
    }
    .subtitle {
      font-size: 1.25rem;
      color: #64748b;
      max-width: 600px;
      margin: 0 auto 2rem;
    }
    .btn-primary {
      background: #0f766e;
      color: white;
      padding: 12px 24px;
      border-radius: 10px;
      border: none;
      font-weight: 600;
      cursor: pointer;
      transition: transform 0.2s;
    }
    .btn-primary:hover {
      transform: scale(1.05);
      background: #0d9488;
    }
    .features-grid {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(250px, 1fr));
      gap: 20px;
      margin-top: 40px;
    }
    .feature-card {
      background: white;
      padding: 30px;
      border-radius: 15px;
      text-align: center;
      box-shadow: 0 4px 6px rgba(0,0,0,0.05);
      border: 1px solid #e2e8f0;
    }
    .feature-card h3 {
      margin: 15px 0 10px;
      color: #1e293b;
    }
    .feature-card p {
      color: #64748b;
      font-size: 0.95rem;
    }
    .icon {
      font-size: 2.5rem;
    }
    @keyframes fadeIn {
      from { opacity: 0; transform: translateY(20px); }
      to { opacity: 1; transform: translateY(0); }
    }
  `]
})
export class HomeComponent {
  welcomeMessage = signal('Hola Mundo');
}