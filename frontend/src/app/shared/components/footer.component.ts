import { Component } from '@angular/core';
import { RouterLink } from '@angular/router';

@Component({
  selector: 'app-footer',
  standalone: true,
  imports: [RouterLink],
  template: `
    <footer class="main-footer">
      <div class="footer-content">
        
        <div class="footer-col brand-col">
          <h3 class="footer-brand">VITRINA<span class="highlight">3D</span></h3>
          <p class="footer-desc">
            Preservando y difundiendo el patrimonio cultural de Tacna a través de la tecnología de escaneo y visualización 3D.
          </p>
        </div>

        <div class="footer-col links-col">
          <h4>Explorar</h4>
          <ul class="footer-links">
            <li><a routerLink="/">Inicio</a></li>
            <li><a routerLink="/publicaciones">Catálogo de Piezas</a></li>
            <li><a routerLink="/admin">Acceso Administrativo</a></li>
          </ul>
        </div>

        <div class="footer-col contact-col">
          <h4>Institución</h4>
          <ul class="footer-contact">
            <li>
               <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke-width="1.5" stroke="currentColor" class="w-5 h-5"><path stroke-linecap="round" stroke-linejoin="round" d="M12 21v-8.25M15.75 21v-8.25M8.25 21v-8.25M3 9l9-7 9 7M4.5 9v10.5a2.25 2.25 0 002.25 2.25h10.5a2.25 2.25 0 002.25-2.25V9" /></svg>
               Universidad Nacional Jorge Basadre Grohmann
            </li>
            <li>
              <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke-width="1.5" stroke="currentColor" class="w-5 h-5"><path stroke-linecap="round" stroke-linejoin="round" d="M15 10.5a3 3 0 11-6 0 3 3 0 016 0z" /><path stroke-linecap="round" stroke-linejoin="round" d="M19.5 10.5c0 7.142-7.5 11.25-7.5 11.25S4.5 17.642 4.5 10.5a7.5 7.5 0 0115 0z" /></svg>
              Tacna, Perú
            </li>
          </ul>
        </div>
      </div>

      <div class="footer-bottom">
        <p>© 2026 Vitrina Cultural Tacna. Todos los derechos reservados.</p>
      </div>
    </footer>
  `,
  styles: [`
    .main-footer {
      background: var(--bg-nav); /* VARIABLE */
      border-top: 1px solid var(--border-color); /* VARIABLE */
      padding-top: 60px;
      margin-top: auto;
      transition: background-color 0.3s;
    }

    .footer-content {
      max-width: 1200px;
      margin: 0 auto;
      padding: 0 20px 40px;
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(250px, 1fr));
      gap: 40px;
    }

    h3.footer-brand {
      color: var(--text-main); /* VARIABLE */
      font-size: 1.5rem;
      margin-bottom: 20px;
    }
    .highlight { color: var(--primary); } /* VARIABLE */

    h4 {
      color: var(--text-main); /* VARIABLE */
      font-size: 1.1rem;
      margin-bottom: 20px;
      text-transform: uppercase;
      letter-spacing: 1px;
      font-weight: 700;
    }

    .footer-desc {
      color: var(--text-muted); /* VARIABLE */
      line-height: 1.6;
    }

    ul {
      list-style: none;
      padding: 0;
      margin: 0;
    }

    ul li {
      margin-bottom: 15px;
    }

    .footer-links a {
      color: var(--text-muted); /* VARIABLE */
      text-decoration: none;
      transition: color 0.3s, padding-left 0.3s;
      display: inline-block;
    }

    .footer-links a:hover {
      color: var(--primary); /* VARIABLE */
      padding-left: 5px;
    }

    .footer-contact li {
      color: var(--text-muted); /* VARIABLE */
      display: flex;
      align-items: center;
      gap: 10px;
    }
    .w-5 { width: 20px; }
    .h-5 { height: 20px; }

    .footer-bottom {
      background: var(--bg-main); /* VARIABLE */
      padding: 20px;
      text-align: center;
      border-top: 1px solid var(--border-color);
    }

    .footer-bottom p {
      color: var(--text-muted);
      font-size: 0.9rem;
      margin: 0;
    }

    /* --- OPTIMIZACIÓN MÓVIL --- */
    @media (max-width: 768px) {
      .main-footer {
        padding-top: 30px; /* Menos espacio arriba */
      }
      .footer-content {
        text-align: center; /* Centrar todo el contenido */
        gap: 30px;
      }
      .footer-contact li {
        justify-content: center; /* Centrar los iconos con el texto */
      }
    }
  `]
})
export class FooterComponent {}