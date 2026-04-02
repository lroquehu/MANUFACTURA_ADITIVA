import { Component, signal, Inject, PLATFORM_ID, OnInit, HostListener } from '@angular/core';
import { RouterLink, RouterLinkActive } from '@angular/router';
import { isPlatformBrowser, CommonModule } from '@angular/common';

@Component({
  selector: 'app-navbar',
  standalone: true,
  imports: [RouterLink, RouterLinkActive, CommonModule],
  template: `
    <nav class="navbar" [class.scrolled]="isScrolled()">
      <div class="container">
        <a routerLink="/" class="brand">
          VITRINA<span class="highlight">3D</span>
        </a>

        <div class="nav-icons">

          <button class="icon-btn theme-toggle" (click)="toggleTheme()"
            [attr.aria-label]="isDark() ? 'Activar modo claro' : 'Activar modo oscuro'">
            <!-- Sol (modo claro activo) -->
            <svg *ngIf="isDark()" xmlns="http://www.w3.org/2000/svg" fill="none"
              viewBox="0 0 24 24" stroke-width="1.5" stroke="currentColor" class="w-6 h-6">
              <path stroke-linecap="round" stroke-linejoin="round"
                d="M12 3v2.25m6.364.386l-1.591 1.591M21 12h-2.25m-.386 6.364l-1.591-1.591M12 18.75V21m-4.773-4.227l-1.591 1.591M5.25 12H3m4.227-4.773L5.636 5.636M15.75 12a3.75 3.75 0 11-7.5 0 3.75 3.75 0 017.5 0z"/>
            </svg>
            <!-- Luna (modo oscuro activo) -->
            <svg *ngIf="!isDark()" xmlns="http://www.w3.org/2000/svg" fill="none"
              viewBox="0 0 24 24" stroke-width="1.5" stroke="currentColor" class="w-6 h-6">
              <path stroke-linecap="round" stroke-linejoin="round"
                d="M21.752 15.002A9.718 9.718 0 0118 15.75c-5.385 0-9.75-4.365-9.75-9.75 0-1.33.266-2.597.748-3.752A9.753 9.753 0 003 11.25C3 16.635 7.365 21 12.75 21a9.753 9.753 0 009.002-5.998z"/>
            </svg>
          </button>

          <div class="separator"></div>

          <a routerLink="/" class="icon-link"
            routerLinkActive="active" [routerLinkActiveOptions]="{exact: true}">
            <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor" class="w-6 h-6">
              <path d="M11.47 3.84a.75.75 0 011.06 0l8.69 8.69a.75.75 0 101.06-1.06l-8.689-8.69a2.25 2.25 0 00-3.182 0l-8.69 8.69a.75.75 0 001.061 1.06l8.69-8.69z"/>
              <path d="M12 5.432l8.159 8.159c.03.03.06.058.091.086v6.198c0 1.035-.84 1.875-1.875 1.875H15a.75.75 0 01-.75-.75v-4.5a.75.75 0 00-.75-.75h-3a.75.75 0 00-.75.75V21a.75.75 0 01-.75.75H5.625a1.875 1.875 0 01-1.875-1.875v-6.198a2.29 2.29 0 00.091-.086L12 5.43z"/>
            </svg>
          </a>

          <a routerLink="/publicaciones" class="icon-link" routerLinkActive="active">
            <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor" class="w-6 h-6">
              <path fill-rule="evenodd" d="M1.5 5.625c0-1.036.84-1.875 1.875-1.875h17.25c1.035 0 1.875.84 1.875 1.875v12.75c0 1.035-.84 1.875-1.875 1.875H3.375a1.875 1.875 0 01-1.875-1.875V5.625zM21 9.375A.375.375 0 0020.625 9h-1.5a.375.375 0 00-.375.375v1.5c0 .207.168.375.375.375h1.5a.375.375 0 00.375-.375v-1.5zm0 3.75a.375.375 0 00-.375-.375h-1.5a.375.375 0 00-.375.375v1.5c0 .207.168.375.375.375h1.5a.375.375 0 00.375-.375v-1.5zm0 3.75a.375.375 0 00-.375-.375h-1.5a.375.375 0 00-.375.375v1.5c0 .207.168.375.375.375h1.5a.375.75 0 00.375-.375v-1.5zM10.875 9.375a.375.375 0 00-.375-.375h-1.5a.375.375 0 00-.375.375v1.5c0 .207.168.375.375.375h1.5a.375.375 0 00.375-.375v-1.5zm0 3.75a.375.375 0 00-.375-.375h-1.5a.375.375 0 00-.375.375v1.5c0 .207.168.375.375.375h1.5a.375.375 0 00.375-.375v-1.5zm0 3.75a.375.375 0 00-.375-.375h-1.5a.375.375 0 00-.375.375v1.5c0 .207.168.375.375.375h1.5a.375.375 0 00.375-.375v-1.5zM5.625 9.375a.375.375 0 00-.375-.375h-1.5a.375.375 0 00-.375.375v1.5c0 .207.168.375.375.375h1.5a.375.375 0 00.375-.375v-1.5zm0 3.75a.375.375 0 00-.375-.375h-1.5a.375.375 0 00-.375.375v1.5c0 .207.168.375.375.375h1.5a.375.375 0 00.375-.375v-1.5zm0 3.75a.375.375 0 00-.375-.375h-1.5a.375.375 0 00-.375.375v1.5c0 .207.168.375.375.375h1.5a.375.375 0 00.375-.375v-1.5z" clip-rule="evenodd"/>
            </svg>
          </a>

          <a routerLink="/admin" class="icon-link admin-btn" routerLinkActive="active">
            <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor" class="w-6 h-6">
              <path fill-rule="evenodd" d="M18.685 19.097A9.723 9.723 0 0021.75 12c0-5.385-4.365-9.75-9.75-9.75S2.25 6.615 2.25 12a9.723 9.723 0 003.065 7.097A9.716 9.716 0 0012 21.75a9.716 9.716 0 006.685-2.653zm-12.54-1.285A7.486 7.486 0 0112 15a7.486 7.486 0 015.855 2.812A8.224 8.224 0 0112 20.25a8.224 8.224 0 01-5.855-2.438zM15.75 9a3.75 3.75 0 11-7.5 0 3.75 3.75 0 017.5 0z" clip-rule="evenodd"/>
            </svg>
          </a>
        </div>
      </div>
    </nav>
  `,
  styles: [`
    .navbar {
      background-color: var(--bg-nav);
      backdrop-filter: var(--backdrop-blur);
      -webkit-backdrop-filter: var(--backdrop-blur);
      border-bottom: 1px solid var(--border-color);
      position: fixed; top: 0; left: 0; right: 0;
      z-index: 1000; padding: 15px 0; height: 80px;
      display: flex; align-items: center;
      transition: all 0.4s cubic-bezier(0.25, 0.8, 0.25, 1);
    }
    .navbar.scrolled {
      top: 15px;
      width: 90%;
      max-width: 1000px;
      margin: 0 auto;
      height: 70px;
      border-radius: 50px;
      border: 1px solid var(--border-color);
      box-shadow: 0 20px 40px var(--nav-shadow, rgba(0, 0, 0, 0.4));
      backdrop-filter: blur(24px);
      -webkit-backdrop-filter: blur(24px);
      padding: 0 10px;
    }
    :host-context(.light-theme) .navbar.scrolled {
      box-shadow: 0 15px 35px var(--nav-shadow-light, rgba(0, 0, 0, 0.1));
    }
    .container {
      width: 90%; max-width: 1400px; margin: 0 auto;
      display: flex; justify-content: space-between; align-items: center;
    }
    .brand {
      /* Usa la nueva fuente display si está cargada */
      font-family: var(--font-display, 'Bebas Neue', sans-serif);
      font-size: 2rem; font-weight: 900;
      color: var(--text-main);
      text-decoration: none; letter-spacing: 2px;
    }
    .highlight { color: var(--primary); }
    .nav-icons {
      display: flex; align-items: center; gap: 15px;
      background: var(--bg-input);
      padding: 8px 20px; border-radius: 50px;
      border: 1px solid var(--border-color);
      transition: background 0.3s, border-color 0.3s;
    }
    .separator {
      width: 1px; height: 24px;
      background-color: var(--border-color); margin: 0 5px;
    }
    .icon-link, .icon-btn {
      color: var(--text-muted);
      transition: all 0.3s ease;
      display: flex; align-items: center; justify-content: center;
      padding: 8px; border-radius: 50%;
      cursor: pointer; background: transparent; border: none;
    }
    .w-6 { width: 24px; } .h-6 { height: 24px; }
    .icon-link:hover, .icon-link.active, .icon-btn:hover {
      color: var(--primary);
      background: rgba(129, 140, 248, 0.1);
      transform: translateY(-2px);
    }
    @media (max-width: 768px) {
      .navbar { height: 90px; padding: 0; }
      .brand { font-size: 1.5rem; }
      .nav-icons { padding: 6px 12px; gap: 5px; }
      .icon-link, .icon-btn { padding: 6px; }
      .w-6, .h-6 { width: 22px; height: 22px; }
      
      .navbar.scrolled {
        top: 10px; width: 95%; height: 70px;
        border-radius: 40px; padding: 0 15px;
      }
    }
  `]
})
export class NavbarComponent implements OnInit {
  isDark = signal(false);
  isScrolled = signal(false);

  constructor(@Inject(PLATFORM_ID) private platformId: Object) { }

  ngOnInit() {
    if (isPlatformBrowser(this.platformId)) {
      const savedTheme = localStorage.getItem('theme');
      if (savedTheme === 'light') {
        this.isDark.set(false);
        document.body.classList.add('light-theme');
      } else {
        this.isDark.set(true);
        document.body.classList.remove('light-theme');
      }
    }
  }

  @HostListener('window:scroll')
  onWindowScroll() {
    if (isPlatformBrowser(this.platformId)) {
      this.isScrolled.set(window.scrollY > 20);
    }
  }

  toggleTheme() {
    this.isDark.update(d => !d);
    if (isPlatformBrowser(this.platformId)) {
      if (this.isDark()) {
        document.body.classList.remove('light-theme');
        localStorage.setItem('theme', 'dark');
      } else {
        document.body.classList.add('light-theme');
        localStorage.setItem('theme', 'light');
      }
    }
  }
}