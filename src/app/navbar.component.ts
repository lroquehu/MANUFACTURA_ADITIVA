import { Component } from '@angular/core';
import { RouterLink, RouterLinkActive } from '@angular/router';

@Component({
  selector: 'app-navbar',
  standalone: true,
  imports: [RouterLink, RouterLinkActive],
  template: `
    <nav class="navbar">
      <div class="container">
        <a routerLink="/" class="brand">
          VITRINA<span class="highlight">3D</span>
        </a>

        <div class="nav-icons">
          <a routerLink="/" class="icon-link" routerLinkActive="active" [routerLinkActiveOptions]="{exact: true}" aria-label="Inicio">
            <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor" class="w-8 h-8">
              <path d="M11.47 3.84a.75.75 0 011.06 0l8.69 8.69a.75.75 0 101.06-1.06l-8.689-8.69a2.25 2.25 0 00-3.182 0l-8.69 8.69a.75.75 0 001.061 1.06l8.69-8.69z" />
              <path d="M12 5.432l8.159 8.159c.03.03.06.058.091.086v6.198c0 1.035-.84 1.875-1.875 1.875H15a.75.75 0 01-.75-.75v-4.5a.75.75 0 00-.75-.75h-3a.75.75 0 00-.75.75V21a.75.75 0 01-.75.75H5.625a1.875 1.875 0 01-1.875-1.875v-6.198a2.29 2.29 0 00.091-.086L12 5.43z" />
            </svg>
          </a>

          <a routerLink="/publicaciones" class="icon-link" routerLinkActive="active" aria-label="Catálogo">
            <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor" class="w-8 h-8">
              <path fill-rule="evenodd" d="M1.5 5.625c0-1.036.84-1.875 1.875-1.875h17.25c1.035 0 1.875.84 1.875 1.875v12.75c0 1.035-.84 1.875-1.875 1.875H3.375a1.875 1.875 0 01-1.875-1.875V5.625zM21 9.375A.375.375 0 0020.625 9h-1.5a.375.375 0 00-.375.375v1.5c0 .207.168.375.375.375h1.5a.375.375 0 00.375-.375v-1.5zm0 3.75a.375.375 0 00-.375-.375h-1.5a.375.375 0 00-.375.375v1.5c0 .207.168.375.375.375h1.5a.375.375 0 00.375-.375v-1.5zm0 3.75a.375.375 0 00-.375-.375h-1.5a.375.375 0 00-.375.375v1.5c0 .207.168.375.375.375h1.5a.375.375 0 00.375-.375v-1.5zM10.875 9.375a.375.375 0 00-.375-.375h-1.5a.375.375 0 00-.375.375v1.5c0 .207.168.375.375.375h1.5a.375.375 0 00.375-.375v-1.5zm0 3.75a.375.375 0 00-.375-.375h-1.5a.375.375 0 00-.375.375v1.5c0 .207.168.375.375.375h1.5a.375.375 0 00.375-.375v-1.5zm0 3.75a.375.375 0 00-.375-.375h-1.5a.375.375 0 00-.375.375v1.5c0 .207.168.375.375.375h1.5a.375.375 0 00.375-.375v-1.5zM5.625 9.375a.375.375 0 00-.375-.375h-1.5a.375.375 0 00-.375.375v1.5c0 .207.168.375.375.375h1.5a.375.375 0 00.375-.375v-1.5zm0 3.75a.375.375 0 00-.375-.375h-1.5a.375.375 0 00-.375.375v1.5c0 .207.168.375.375.375h1.5a.375.375 0 00.375-.375v-1.5zm0 3.75a.375.375 0 00-.375-.375h-1.5a.375.375 0 00-.375.375v1.5c0 .207.168.375.375.375h1.5a.375.375 0 00.375-.375v-1.5z" clip-rule="evenodd" />
            </svg>
          </a>

           <a routerLink="/admin" class="icon-link admin-btn" routerLinkActive="active" aria-label="Admin">
             <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor" class="w-8 h-8">
              <path fill-rule="evenodd" d="M18.685 19.097A9.723 9.723 0 0021.75 12c0-5.385-4.365-9.75-9.75-9.75S2.25 6.615 2.25 12a9.723 9.723 0 003.065 7.097A9.716 9.716 0 0012 21.75a9.716 9.716 0 006.685-2.653zm-12.54-1.285A7.486 7.486 0 0112 15a7.486 7.486 0 015.855 2.812A8.224 8.224 0 0112 20.25a8.224 8.224 0 01-5.855-2.438zM15.75 9a3.75 3.75 0 11-7.5 0 3.75 3.75 0 017.5 0z" clip-rule="evenodd" />
            </svg>
          </a>
        </div>
      </div>
    </nav>
  `,
  styles: [`
    .navbar {
      /* Fondo semitransparente y efecto blur (Glassmorphism) */
      background-color: rgba(5, 5, 17, 0.85);
      backdrop-filter: blur(12px);
      -webkit-backdrop-filter: blur(12px);
      border-bottom: 1px solid rgba(255, 255, 255, 0.1);
      position: fixed; /* Fijo en la parte superior */
      top: 0;
      left: 0;
      right: 0;
      z-index: 1000;
      padding: 15px 0;
      height: 80px; /* Altura fija profesional */
      display: flex;
      align-items: center;
    }

    .container {
      width: 90%;
      max-width: 1400px;
      margin: 0 auto;
      display: flex;
      justify-content: space-between;
      align-items: center;
    }

    .brand {
      font-size: 1.8rem;
      font-weight: 900;
      color: white;
      text-decoration: none;
      letter-spacing: 1px;
      background: linear-gradient(to right, #fff, #94a3b8);
      -webkit-background-clip: text;
      -webkit-text-fill-color: transparent;
      background-clip: text;
      color: transparent;
    }
    
    .highlight { color: #818cf8; -webkit-text-fill-color: #818cf8; }

    .nav-icons {
      display: flex;
      align-items: center;
      gap: 25px; /* Espacio entre iconos */
      background: rgba(255,255,255,0.05);
      padding: 10px 20px;
      border-radius: 50px;
      border: 1px solid rgba(255,255,255,0.1);
    }

    /* Estilos de los Iconos */
    .icon-link {
      color: #94a3b8;
      transition: all 0.3s ease;
      display: flex;
      align-items: center;
      justify-content: center;
      padding: 5px;
      border-radius: 50%;
    }

    /* Tamaño de los SVG */
    .w-8 { width: 32px; }
    .h-8 { height: 32px; }

    /* Efectos Hover y Activo */
    .icon-link:hover, .icon-link.active {
      color: #818cf8;
      transform: translateY(-3px); /* Pequeño salto al pasar el mouse */
      filter: drop-shadow(0 0 8px rgba(129, 140, 248, 0.6)); /* Brillo */
    }

    .admin-btn {
      border-left: 2px solid rgba(255,255,255,0.1);
      padding-left: 25px;
      margin-left: 5px;
    }
  `]
})
export class NavbarComponent {}