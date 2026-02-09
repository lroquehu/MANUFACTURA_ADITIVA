import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';

@Component({
  selector: 'app-home',
  standalone: true,
  imports: [CommonModule, RouterLink],
  template: `
    <div class="mafoe-container">
      
      <header class="top-bar">
        <div class="logo-text">VITRINA CULTURAL</div>
        <div class="user-icon">
          <svg viewBox="0 0 24 24" fill="currentColor" class="icon">
            <path d="M12 12c2.21 0 4-1.79 4-4s-1.79-4-4-4-4 1.79-4 4 1.79 4 4 4zm0 2c-2.67 0-8 1.34-8 4v2h16v-2c0-2.66-5.33-4-8-4z"/>
          </svg>
        </div>
      </header>

      <div class="main-content">
        <div class="left-panel">
          <h1 class="main-title">MANUFACTURA<br>ADITIVA</h1>
          
          <p class="subtitle">
            Fabricación digital aplicada a formas<br>
            culturales y diseño de identidad.
          </p>

          <nav class="menu-list">
            <a class="menu-item" routerLink="/publicaciones" [queryParams]="{q: 'artes'}">
              <span class="circle-icon"></span>
              <span class="btn-pill">ARTES Y ARQUEOLOGÍA</span>
            </a>
            
            <a class="menu-item" routerLink="/publicaciones" [queryParams]="{q: 'textil'}">
              <span class="circle-icon"></span>
              <span class="btn-pill">TEXTILES</span>
            </a>
            
            <a class="menu-item" routerLink="/publicaciones" [queryParams]="{q: 'gastronomia'}">
              <span class="circle-icon"></span>
              <span class="btn-pill">GASTRONOMÍA</span>
            </a>
            
            <a class="menu-item" routerLink="/publicaciones" [queryParams]="{q: 'joyeria'}">
              <span class="circle-icon"></span>
              <span class="btn-pill">JOYERÍA</span>
            </a>
          </nav>
        </div>

        <div class="right-panel">
          <img 
            src="https://images.unsplash.com/photo-1610701596007-11502861dcfa?q=80&w=1000&auto=format&fit=crop" 
            alt="Pieza Cultural 3D" 
            class="hero-image"
          >
        </div>
      </div>
    </div>
  `,
  styles: [`
    :host {
      display: block;
      width: 100%;
      /* Ocupa toda la altura menos la barra de navegación global si existe */
      min-height: 90vh; 
    }

    .mafoe-container {
      background-color: #ECE9D7; /* El color CREMA de tu referencia */
      width: 100%;
      min-height: 100%;
      padding: 30px 60px;
      font-family: 'Inter', sans-serif;
      box-sizing: border-box;
      color: #5A4633;
      overflow: hidden; /* Evita scroll innecesario */
    }

    /* --- HEADER INTERNO --- */
    .top-bar {
      display: flex;
      justify-content: space-between;
      align-items: center;
      margin-bottom: 20px;
    }

    .logo-text {
      font-size: 1rem;
      letter-spacing: 2px;
      text-transform: uppercase;
      color: #8C7B6C;
      font-weight: 600;
    }

    .user-icon .icon {
      width: 32px;
      height: 32px;
      color: #7B5E40; /* Marrón Icono */
    }

    /* --- LAYOUT PRINCIPAL --- */
    .main-content {
      display: grid;
      grid-template-columns: 1fr 1fr; /* Mitad y mitad */
      height: 80vh; /* Altura para centrar contenido */
      align-items: center;
    }

    /* --- PANEL IZQUIERDO --- */
    .left-panel {
      padding-left: 20px;
      display: flex;
      flex-direction: column;
      justify-content: center;
    }

    .main-title {
      font-family: 'Times New Roman', serif; /* Fuente Serif elegante */
      font-size: 5.5rem; /* Título GIGANTE */
      line-height: 0.9;
      font-weight: 400;
      color: #7B5E40; /* Marrón dorado oscuro */
      text-transform: uppercase;
      margin: 0 0 20px 0;
    }

    .subtitle {
      font-size: 1.1rem;
      color: #8C7B6C;
      margin-bottom: 50px;
      line-height: 1.5;
    }

    /* --- LISTA DE BOTONES --- */
    .menu-list {
      display: flex;
      flex-direction: column;
      gap: 25px; /* Espacio entre botones */
    }

    .menu-item {
      display: flex;
      align-items: center;
      gap: 20px;
      text-decoration: none;
      transition: transform 0.2s ease;
      cursor: pointer;
    }

    .menu-item:hover {
      transform: translateX(15px); /* Efecto de movimiento al pasar mouse */
    }

    .circle-icon {
      width: 28px;
      height: 28px;
      border: 3px solid #2C2C2C; /* Borde grueso negro */
      border-radius: 50%;
      background-color: #E6C782; /* Mismo amarillo que el botón */
      flex-shrink: 0;
    }

    .btn-pill {
      background-color: #E6C782; /* AMARILLO MOSTAZA */
      border: 3px solid #2C2C2C; /* Borde Negro */
      padding: 12px 0;
      width: 220px; /* Ancho fijo para uniformidad */
      text-align: center;
      border-radius: 50px; /* Forma de píldora */
      color: #2C2C2C;
      font-weight: 700;
      letter-spacing: 1px;
      font-size: 0.9rem;
      box-shadow: 4px 4px 0px rgba(0,0,0,0.1); /* Sombra sutil */
    }

    /* --- PANEL DERECHO (IMAGEN) --- */
    .right-panel {
      display: flex;
      justify-content: center;
      align-items: center;
      position: relative;
    }

    .hero-image {
      width: 100%;
      max-width: 550px;
      height: auto;
      object-fit: contain;
      /* Animación suave de flotación */
      animation: float 6s ease-in-out infinite;
      /* Recorte circular suave opcional o sombra */
      filter: drop-shadow(0 20px 30px rgba(0,0,0,0.15));
      border-radius: 20px;
    }

    @keyframes float {
      0% { transform: translateY(0px); }
      50% { transform: translateY(-25px); }
      100% { transform: translateY(0px); }
    }

    /* --- RESPONSIVE (Móvil) --- */
    @media (max-width: 900px) {
      .main-content {
        grid-template-columns: 1fr; /* Una sola columna */
        text-align: center;
        height: auto;
      }
      
      .left-panel {
        padding: 0;
        align-items: center;
        order: 2; /* Texto abajo */
      }
      
      .right-panel {
        order: 1; /* Imagen arriba */
        margin-bottom: 40px;
      }

      .main-title {
        font-size: 3.5rem;
      }

      .menu-item {
        justify-content: center;
      }
      
      .hero-image {
        max-width: 300px;
      }
    }
  `]
})
export class HomeComponent {}