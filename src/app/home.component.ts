import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';

@Component({
  selector: 'app-home',
  standalone: true,
  imports: [CommonModule, RouterLink],
  template: `
    <header class="hero">
      <div class="hero-overlay">
        <div class="hero-content">
          <span class="pill-badge">Innovación & Cultura</span>
          <h1 class="hero-title">
            Redescubre la Historia de <br>
            <span class="text-gradient">Tacna en 3D</span>
          </h1>
          <p class="hero-subtitle">
            Una vitrina digital donde la manufactura aditiva preserva nuestra identidad. 
            Explora réplicas, maquetas y arte local digitalizado.
          </p>
          <div class="hero-actions">
            <button class="btn-primary" routerLink="/publicaciones">Ver Colección</button>
            <button class="btn-secondary" (click)="scrollToSection('about')">Conocer Más</button>
          </div>
        </div>
      </div>
    </header>

    <section id="about" class="section-container split-layout">
      <div class="text-content">
        <h2 class="section-title">Tecnología al servicio de la Identidad</h2>
        <p>
          El proyecto <strong>Manufactura Aditiva</strong> nace en las aulas de la UNJBG con un propósito claro:
          utilizar la ingeniería moderna para valorar nuestro pasado.
        </p>
        <p>
          Mediante escaneo 3D y modelado digital, estamos creando un archivo perpetuo de los íconos 
          de la Ciudad Heroica, desde el Arco Parabólico hasta las piezas arqueológicas de Miculla.
        </p>
        <div class="stats-row">
          <div class="stat-item">
            <strong>+50</strong>
            <span>Piezas</span>
          </div>
          <div class="stat-item">
            <strong>100%</strong>
            <span>Tacneño</span>
          </div>
          <div class="stat-item">
            <strong>8vo</strong>
            <span>Ciclo</span>
          </div>
        </div>
      </div>
      <div class="image-content">
        <img src="https://images.unsplash.com/photo-1631541909061-71e349d1f203?q=80&w=1000&auto=format&fit=crop" alt="Impresión 3D en proceso">
      </div>
    </section>

    <section class="section-container bg-dark">
      <div class="centered-header">
        <h2 class="text-white">¿Cómo funciona?</h2>
        <p class="text-gray">El proceso de digitalización paso a paso.</p>
      </div>
      
      <div class="features-grid">
        <div class="feature-card">
          <div class="icon-box">📐</div>
          <h3>1. Modelado & Escaneo</h3>
          <p>Capturamos la geometría de monumentos y artesanías usando software CAD y escáneres.</p>
        </div>
        <div class="feature-card">
          <div class="icon-box">💾</div>
          <h3>2. Procesamiento Digital</h3>
          <p>Optimizamos los archivos (STL/OBJ) y los almacenamos en nuestra base de datos PostgreSQL.</p>
        </div>
        <div class="feature-card">
          <div class="icon-box">🖨️</div>
          <h3>3. Materialización</h3>
          <p>Las piezas cobran vida mediante impresoras 3D usando materiales como PLA y Resina.</p>
        </div>
      </div>
    </section>

    <section class="cta-section">
      <div class="cta-content">
        <h2>¿Listo para explorar la vitrina?</h2>
        <p>Navega por nuestro catálogo y descarga los modelos para tu propia impresora.</p>
        <button class="btn-primary big-btn" routerLink="/publicaciones">Ir al Catálogo Ahora</button>
      </div>
    </section>
  `,
  styles: [`
    /* --- HERO SECTION --- */
    .hero {
      position: relative;
      height: 90vh; /* Ocupa casi toda la pantalla */
      min-height: 600px;
      background-image: url('https://images.unsplash.com/photo-1595867167732-f2549a8837e2?q=80&w=2070&auto=format&fit=crop'); /* Imagen de fondo: Monumento o Textura */
      background-size: cover;
      background-position: center;
      background-attachment: fixed; /* Efecto Parallax simple */
      display: flex;
      align-items: center;
      justify-content: center;
    }

    .hero-overlay {
      background: linear-gradient(135deg, rgba(15, 23, 42, 0.9) 0%, rgba(15, 118, 110, 0.8) 100%);
      position: absolute;
      top: 0; left: 0; right: 0; bottom: 0;
      display: flex;
      align-items: center;
      justify-content: center;
      text-align: center;
      padding: 20px;
    }

    .hero-content {
      max-width: 800px;
      color: white;
      animation: fadeUp 1s ease-out;
    }

    .pill-badge {
      background: rgba(255, 255, 255, 0.1);
      border: 1px solid rgba(255, 255, 255, 0.2);
      padding: 8px 16px;
      border-radius: 50px;
      font-size: 0.85rem;
      text-transform: uppercase;
      letter-spacing: 1px;
      margin-bottom: 20px;
      display: inline-block;
      backdrop-filter: blur(5px);
    }

    .hero-title {
      font-size: 4rem;
      font-weight: 800;
      line-height: 1.1;
      margin-bottom: 20px;
    }

    .text-gradient {
      background: linear-gradient(to right, #2dd4bf, #fff);
      -webkit-background-clip: text;
      -webkit-text-fill-color: transparent;
    }

    .hero-subtitle {
      font-size: 1.25rem;
      color: #cbd5e1;
      margin-bottom: 40px;
      line-height: 1.6;
    }

    .hero-actions {
      display: flex;
      gap: 15px;
      justify-content: center;
    }

    /* --- GENERAL SECTIONS --- */
    .section-container {
      padding: 80px 20px;
      max-width: 1200px;
      margin: 0 auto;
    }

    .bg-dark {
      background-color: #1e293b;
      max-width: 100%; /* Full width background */
    }

    .section-title {
      font-size: 2.5rem;
      color: #1e293b;
      margin-bottom: 20px;
    }

    /* --- SPLIT LAYOUT (Texto - Imagen) --- */
    .split-layout {
      display: grid;
      grid-template-columns: 1fr 1fr;
      gap: 60px;
      align-items: center;
    }

    .text-content p {
      font-size: 1.1rem;
      color: #475569;
      line-height: 1.7;
      margin-bottom: 20px;
    }

    .image-content img {
      width: 100%;
      border-radius: 20px;
      box-shadow: 0 20px 40px rgba(0,0,0,0.1);
      transform: rotate(2deg);
      transition: transform 0.3s;
    }

    .image-content img:hover {
      transform: rotate(0deg) scale(1.02);
    }

    /* --- STATS --- */
    .stats-row {
      display: flex;
      gap: 40px;
      margin-top: 30px;
      border-top: 1px solid #e2e8f0;
      padding-top: 30px;
    }

    .stat-item strong {
      display: block;
      font-size: 2rem;
      color: #0f766e;
    }

    .stat-item span {
      font-size: 0.9rem;
      color: #64748b;
      text-transform: uppercase;
      letter-spacing: 1px;
    }

    /* --- FEATURES GRID --- */
    .centered-header {
      text-align: center;
      margin-bottom: 60px;
    }

    .text-white { color: white; }
    .text-gray { color: #94a3b8; font-size: 1.2rem; }

    .features-grid {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(300px, 1fr));
      gap: 30px;
      max-width: 1200px;
      margin: 0 auto;
    }

    .feature-card {
      background: rgba(255, 255, 255, 0.05);
      padding: 40px;
      border-radius: 20px;
      border: 1px solid rgba(255, 255, 255, 0.1);
      transition: transform 0.3s;
    }

    .feature-card:hover {
      transform: translateY(-10px);
      background: rgba(255, 255, 255, 0.1);
    }

    .feature-card h3 { color: white; margin: 20px 0 10px; font-size: 1.5rem; }
    .feature-card p { color: #cbd5e1; line-height: 1.6; }
    .icon-box { font-size: 3rem; }

    /* --- CTA SECTION --- */
    .cta-section {
      text-align: center;
      padding: 100px 20px;
      background: #f0f9ff;
    }

    .cta-content h2 {
      font-size: 2.5rem;
      color: #0f172a;
      margin-bottom: 20px;
    }

    /* --- BUTTONS --- */
    .btn-primary {
      background: #2dd4bf;
      color: #0f172a;
      padding: 15px 35px;
      border-radius: 50px;
      border: none;
      font-weight: 700;
      font-size: 1rem;
      cursor: pointer;
      transition: all 0.3s;
      text-decoration: none;
      display: inline-block;
    }

    .btn-primary:hover {
      background: #14b8a6;
      transform: scale(1.05);
      box-shadow: 0 10px 20px rgba(45, 212, 191, 0.3);
    }

    .btn-secondary {
      background: transparent;
      color: white;
      border: 2px solid rgba(255,255,255,0.3);
      padding: 13px 30px;
      border-radius: 50px;
      font-weight: 600;
      cursor: pointer;
      transition: all 0.3s;
    }

    .btn-secondary:hover {
      background: white;
      color: #0f172a;
    }

    /* --- RESPONSIVE --- */
    @media (max-width: 768px) {
      .hero-title { font-size: 2.5rem; }
      .split-layout { grid-template-columns: 1fr; }
      .image-content { order: -1; } /* Imagen primero en móvil */
    }

    @keyframes fadeUp {
      from { opacity: 0; transform: translateY(30px); }
      to { opacity: 1; transform: translateY(0); }
    }
  `]
})
export class HomeComponent {
  scrollToSection(sectionId: string) {
    const element = document.getElementById(sectionId);
    if (element) {
      element.scrollIntoView({ behavior: 'smooth' });
    }
  }
}