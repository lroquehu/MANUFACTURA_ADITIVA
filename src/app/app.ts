// src/app/app.ts
import { Component } from '@angular/core';
import { RouterLink, RouterOutlet, RouterLinkActive } from '@angular/router'; // <--- IMPORTANTE

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [RouterOutlet, RouterLink, RouterLinkActive], // <--- AÑADIR AQUÍ TAMBIÉN
  template: `
    <nav class="navbar">
      <div class="brand">Vitrina Cultural de Tacna</div>
      <div class="nav-links">
        <a routerLink="/" routerLinkActive="active" [routerLinkActiveOptions]="{exact: true}">Inicio</a>
        <a routerLink="/publicaciones" routerLinkActive="active">Publicaciones</a>
        <a routerLink="/admin" routerLinkActive="active">Admin</a>
      </div>
    </nav>
    <main>
      <router-outlet />
    </main>
  `,
  styles: [`
    .navbar {
      display: flex;
      justify-content: space-between;
      align-items: center;
      padding: 1rem 2rem;
      background-color: white;
      border-bottom: 1px solid #e2e8f0;
    }
    .brand {
      font-size: 1.25rem;
      font-weight: 800;
      color: #0f766e;
      text-transform: uppercase;
    }
    .nav-links {
      display: flex;
      gap: 1rem;
    }
    nav a {
      text-decoration: none;
      color: #64748b;
      font-weight: 600;
      padding: 0.5rem 1rem;
      border-radius: 8px;
      transition: all 0.2s;
    }
    nav a.active {
      color: #0f766e;
      background-color: #f0fdfa;
    }
    nav a:hover:not(.active) {
      background-color: #f8fafc;
    }
  `]
})
export class App {}