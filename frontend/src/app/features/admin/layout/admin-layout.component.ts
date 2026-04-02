import { Component, OnInit, inject, PLATFORM_ID, signal, HostListener, computed } from '@angular/core';
import { CommonModule, isPlatformBrowser } from '@angular/common';
import { Router, NavigationEnd, RouterLink, RouterLinkActive, RouterOutlet } from '@angular/router';
import { AuthService } from '../../../core/services/auth.service';
import { ToastComponent } from '../../../shared/components/toast/toast.component';
import { filter } from 'rxjs';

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
  router = inject(Router);

  // Datos derivados del servicio de autenticación
  username = computed(() => this.authService.currentUser()?.username || 'Usuario');
  userRole = computed(() => this.authService.currentUser()?.role || 'Administrador');

  isMobileMenuOpen = signal(false);
  isSidebarCollapsed = signal(false);
  showMobileButton = signal(true);
  isProfileDropdownOpen = signal(false);
  isDark = signal(true);
  
  // Breadcrumb
  currentPathName = signal('Dashboard');

  // Saludo Dinámico
  greetingMessage = signal('');
  dateString = signal('');

  private lastScrollTop = 0;
  private touchStartX = 0;

  ngOnInit() {
    // Listen to route changes to update breadcrumb
    this.router.events.pipe(
      filter(event => event instanceof NavigationEnd)
    ).subscribe((event: any) => {
      this.updateBreadcrumb(event.urlAfterRedirects);
    });
    
    // Initial breadcrumb setup
    if (isPlatformBrowser(this.platformId)) {
      this.updateBreadcrumb(this.router.url);
      this.setupGreeting();

      const savedTheme = localStorage.getItem('theme');
      if (savedTheme === 'light') {
        this.isDark.set(false);
      } else {
        this.isDark.set(true);
      }
    }
  }

  setupGreeting() {
    const hour = new Date().getHours();
    if (hour < 12) this.greetingMessage.set('Buenos días');
    else if (hour < 18) this.greetingMessage.set('Buenas tardes');
    else this.greetingMessage.set('Buenas noches');

    const options: Intl.DateTimeFormatOptions = { weekday: 'long', day: 'numeric', month: 'long' };
    let dateStr = new Date().toLocaleDateString('es-ES', options);
    dateStr = dateStr.charAt(0).toUpperCase() + dateStr.slice(1);
    this.dateString.set(dateStr);
  }

  updateBreadcrumb(url: string) {
    if (url.includes('dashboard')) this.currentPathName.set('Dashboard');
    else if (url.includes('analiticas')) this.currentPathName.set('Analíticas');
    else if (url.includes('piezas')) this.currentPathName.set('Gestión de Piezas');
    else if (url.includes('categorias')) this.currentPathName.set('Categorías');
    else if (url.includes('configuracion')) this.currentPathName.set('Configuración e IoT');
    else this.currentPathName.set('Panel');
  }

  @HostListener('window:scroll')
  onWindowScroll() {
    if (!isPlatformBrowser(this.platformId)) return;
    
    const scrollTop = window.scrollY || document.documentElement.scrollTop;
    this.showMobileButton.set(scrollTop < this.lastScrollTop || scrollTop < 50);
    this.lastScrollTop = scrollTop <= 0 ? 0 : scrollTop;
  }

  @HostListener('document:click', ['$event'])
  onDocumentClick(event: MouseEvent) {
    // Cerrar dropdown si se hace click fuera
    const target = event.target as HTMLElement;
    if (!target.closest('.user-dropdown-container')) {
      this.isProfileDropdownOpen.set(false);
    }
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

  toggleProfileDropdown(event: Event) {
    event.stopPropagation();
    this.isProfileDropdownOpen.update(v => !v);
  }

  logout() {
    this.authService.logout();
    this.router.navigate(['/admin']);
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

  onTouchStart(event: TouchEvent) {
    this.touchStartX = event.changedTouches[0].screenX;
  }

  onTouchEnd(event: TouchEvent) {
    const touchEndX = event.changedTouches[0].screenX;
    if (this.touchStartX - touchEndX > 50) {
      this.closeMobileMenu();
    }
  }

  get initial() {
    return this.username().charAt(0).toUpperCase();
  }
}