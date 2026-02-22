import { Component, OnInit, inject, PLATFORM_ID, signal, HostListener } from '@angular/core';
import { CommonModule, isPlatformBrowser } from '@angular/common';
import { RouterLink, RouterLinkActive, RouterOutlet } from '@angular/router';

@Component({
  selector: 'app-admin-layout',
  standalone: true,
  imports: [CommonModule, RouterLink, RouterLinkActive, RouterOutlet],
  templateUrl: './admin-layout.component.html',
  styleUrl: './admin-layout.component.css'
})
export class AdminLayoutComponent implements OnInit {
  platformId = inject(PLATFORM_ID);
  username = signal<string>('Administrador');
  userRole = signal<string>('Panel de Control');
  isMobileMenuOpen = signal(false);
  showMobileButton = signal(true);
  exhibitionMode = signal(false); // Estado del Modo Exhibición
  audioMode = signal(false); // Estado de Controles de Audio
  private lastScrollTop = 0;
  private touchStartX = 0;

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

      // Cargar estado del Modo Exhibición
      const exhibitionState = localStorage.getItem('exhibition_mode');
      this.exhibitionMode.set(exhibitionState === 'true');

      // Cargar estado de Audio
      const audioState = localStorage.getItem('audio_mode');
      this.audioMode.set(audioState === 'true');
    }
  }

  toggleExhibitionMode() {
    this.exhibitionMode.update(v => !v);
    if (isPlatformBrowser(this.platformId)) {
      localStorage.setItem('exhibition_mode', String(this.exhibitionMode()));
    }
  }

  toggleAudioMode() {
    this.audioMode.update(v => !v);
    if (isPlatformBrowser(this.platformId)) {
      localStorage.setItem('audio_mode', String(this.audioMode()));
    }
  }

  @HostListener('window:scroll')
  onWindowScroll() {
    if (!isPlatformBrowser(this.platformId)) return;
    
    const scrollTop = window.scrollY || document.documentElement.scrollTop;
    // Si bajamos más de 50px y la posición actual es mayor a la anterior -> Ocultar
    // Si subimos -> Mostrar
    this.showMobileButton.set(scrollTop < this.lastScrollTop || scrollTop < 50);
    
    this.lastScrollTop = scrollTop <= 0 ? 0 : scrollTop;
  }

  toggleMobileMenu() {
    this.isMobileMenuOpen.update(v => !v);
  }

  closeMobileMenu() {
    this.isMobileMenuOpen.set(false);
  }

  onTouchStart(event: TouchEvent) {
    this.touchStartX = event.changedTouches[0].screenX;
  }

  onTouchEnd(event: TouchEvent) {
    const touchEndX = event.changedTouches[0].screenX;
    // Si el dedo se movió más de 50px a la izquierda, cerramos el menú
    if (this.touchStartX - touchEndX > 50) {
      this.closeMobileMenu();
    }
  }

  get initial() {
    return this.username().charAt(0).toUpperCase();
  }
}