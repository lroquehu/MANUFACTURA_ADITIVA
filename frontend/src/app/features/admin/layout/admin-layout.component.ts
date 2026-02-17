import { Component, OnInit, inject, PLATFORM_ID, signal } from '@angular/core';
import { CommonModule, isPlatformBrowser } from '@angular/common';
import { RouterLink, RouterLinkActive, RouterOutlet } from '@angular/router';

@Component({
  selector: 'app-admin-layout',
  standalone: true,
  imports: [CommonModule, RouterLink, RouterLinkActive, RouterOutlet],
  template: `
    <div class="admin-wrapper">
      <aside class="sidebar">
        <div class="user-profile-section">
           <div class="avatar-circle">{{ initial }}</div>
           <div class="user-details">
             <span class="user-name">{{ username() }}</span>
             <span class="user-role">{{ userRole() }}</span>
           </div>
        </div>

        <nav class="nav-menu">
          <a routerLink="/admin/dashboard" routerLinkActive="active" class="nav-item">
            <div class="nav-dot"></div>
            Dashboard
          </a>
          <a routerLink="/admin/piezas" routerLinkActive="active" class="nav-item">
            <div class="nav-dot"></div>
            Piezas
          </a>
        </nav>
      </aside>

      <main class="main-content">
        <div class="content-container">
          <router-outlet></router-outlet>
        </div>
      </main>
    </div>
  `,
  styles: [`
    :host { display: block; }

    .admin-wrapper {
      display: flex;
      min-height: calc(100vh - 80px); /* Restamos altura navbar */
      background-color: var(--bg-main);
    }
    
    /* --- SIDEBAR --- */
    .sidebar { 
      background: var(--bg-nav); 
      border-right: 1px solid var(--border-color); 
      width: 260px; 
      /* Fija la posición */
      position: fixed; 
      top: 80px; 
      bottom: 0; 
      left: 0;
      z-index: 40;
      padding: 30px 20px; /* Padding ajustado */
      display: flex;
      flex-direction: column;
    }

    .user-profile-section {
      display: flex;
      align-items: center;
      gap: 15px;
      padding: 15px;
      margin-bottom: 30px;
      background: var(--bg-input);
      border-radius: 16px;
      border: 1px solid var(--border-color);
    }

    .avatar-circle {
      width: 40px; height: 40px;
      background: linear-gradient(135deg, var(--primary), #a855f7);
      color: white;
      border-radius: 50%;
      display: flex; align-items: center; justify-content: center;
      font-weight: 800;
      box-shadow: 0 4px 10px rgba(0,0,0,0.2);
    }
    
    .user-details { display: flex; flex-direction: column; }
    .user-name { font-weight: 700; font-size: 0.9rem; color: var(--text-main); }
    .user-role { font-size: 0.75rem; color: var(--text-muted); }

    .nav-menu { display: flex; flex-direction: column; gap: 8px; }
    
    .nav-dot {
      width: 6px; height: 6px;
      border-radius: 50%;
      background-color: var(--text-muted);
      opacity: 0.5;
      transition: all 0.3s ease;
    }

    .nav-item { 
      display: flex; align-items: center; gap: 12px; 
      padding: 14px 18px; 
      color: var(--text-muted); 
      text-decoration: none; 
      border-radius: 12px; 
      font-weight: 500; 
      transition: all 0.2s;
    }

    .nav-item:hover { 
      background: var(--bg-input); 
      color: var(--text-main); 
      transform: translateX(5px);
    }

    .nav-item:hover .nav-dot {
      background-color: var(--primary);
      opacity: 1;
    }
    
    .nav-item.active { 
      background: var(--primary); 
      color: white; 
      box-shadow: 0 5px 15px rgba(99, 102, 241, 0.3);
    }

    .nav-item.active .nav-dot {
      background-color: white;
      opacity: 1;
      transform: scale(1.2);
    }

    /* --- CONTENIDO --- */
    .main-content {
      /* Aquí está la magia del encuadre: */
      margin-left: 260px; /* Deja espacio para la sidebar */
      width: calc(100% - 260px); /* Resta el ancho de la sidebar */
      padding: 40px;
      box-sizing: border-box; /* Asegura que el padding no rompa el ancho */
    }

    .content-container {
      max-width: 1400px; /* Evita que se estire demasiado en pantallas ultra anchas */
      margin: 0 auto;
      animation: fadeIn 0.4s ease-out;
    }

    @keyframes fadeIn { from { opacity: 0; transform: translateY(10px); } to { opacity: 1; transform: translateY(0); } }

    @media (max-width: 900px) {
      .sidebar { display: none; } 
      .main-content { margin-left: 0; width: 100%; padding: 20px; }
    }
  `]
})
export class AdminLayoutComponent implements OnInit {
  platformId = inject(PLATFORM_ID);
  username = signal<string>('Administrador');
  userRole = signal<string>('Panel de Control');

  ngOnInit() {
    if (isPlatformBrowser(this.platformId)) {
      const userStr = localStorage.getItem('user');
      if (userStr) {
        try {
          const user = JSON.parse(userStr);
          if (user.username) this.username.set(user.username);
          if (user.role) this.userRole.set(user.role);
        } catch (e) {
          console.error('Error al leer usuario', e);
        }
      }
    }
  }

  get initial() {
    return this.username().charAt(0).toUpperCase();
  }
}