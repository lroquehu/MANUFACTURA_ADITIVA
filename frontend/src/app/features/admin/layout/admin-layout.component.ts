import { Component, OnInit, inject, PLATFORM_ID, signal, HostListener, computed } from '@angular/core';
import { CommonModule, isPlatformBrowser } from '@angular/common';
import { RouterLink, RouterLinkActive, RouterOutlet } from '@angular/router';
import { AuthService } from '../../../core/services/auth.service';
import { ToastComponent } from '../../../shared/components/toast/toast.component';
import { IotService } from '../../../core/services/iot.service';

@Component({
  selector: 'app-admin-layout',
  standalone: true,
  imports: [CommonModule, RouterLink, RouterLinkActive, RouterOutlet, ToastComponent],
  templateUrl: './admin-layout.component.html',
  styleUrl: './admin-layout.component.css'
})
export class AdminLayoutComponent implements OnInit {
  platformId = inject(PLATFORM_ID);
  authService = inject(AuthService);
  iotService = inject(IotService);

  // Datos derivados del servicio de autenticación
  username = computed(() => this.authService.currentUser()?.username || 'Usuario');
  userRole = computed(() => this.authService.currentUser()?.role || 'Panel de Control');

  isMobileMenuOpen = signal(false);
  isSidebarCollapsed = signal(false);
  showMobileButton = signal(true);
  exhibitionMode = signal(false); // Estado del Modo Exhibición
  audioMode = signal(false); // Estado de Controles de Audio
  motorMode = signal(false); // NUEVO: Estado de Controles de Motor
  private lastScrollTop = 0;
  private touchStartX = 0;

  ngOnInit() {
    if (isPlatformBrowser(this.platformId)) {
      // Cargar estado del Modo Exhibición
      const exhibitionState = localStorage.getItem('exhibition_mode');
      this.exhibitionMode.set(exhibitionState === 'true');
      
      // Si recargamos la página y el modo está activo, aseguramos la conexión
      if (this.exhibitionMode()) {
        this.iotService.connect();
      }

      // Cargar estado de Audio
      const audioState = localStorage.getItem('audio_mode');
      this.audioMode.set(audioState === 'true');

      // Cargar estado de Motor
      const motorState = localStorage.getItem('motor_mode');
      this.motorMode.set(motorState === 'true');
    }
  }

  toggleExhibitionMode() {
    this.exhibitionMode.update(v => !v);
    if (isPlatformBrowser(this.platformId)) {
      localStorage.setItem('exhibition_mode', String(this.exhibitionMode()));
      
      // Activar o desactivar conexión IoT en tiempo real
      if (this.exhibitionMode()) {
        this.iotService.connect();
      } else {
        this.iotService.disconnect();
      }
    }
  }

  toggleAudioMode() {
    this.audioMode.update(v => !v);
    if (isPlatformBrowser(this.platformId)) {
      localStorage.setItem('audio_mode', String(this.audioMode()));
    }
  }

  toggleMotorMode() {
    this.motorMode.update(v => !v);
    if (isPlatformBrowser(this.platformId)) {
      localStorage.setItem('motor_mode', String(this.motorMode()));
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

  toggleSidebar() {
    this.isSidebarCollapsed.update(v => !v);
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