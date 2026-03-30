import {
  Component, signal, inject, OnInit, OnDestroy, AfterViewInit, effect,
  PLATFORM_ID, CUSTOM_ELEMENTS_SCHEMA,
  ViewChildren, QueryList, ElementRef, HostListener
} from '@angular/core';
import { CommonModule, isPlatformBrowser } from '@angular/common';
import { RouterLink } from '@angular/router';
import { HttpClient } from '@angular/common/http';
import { API_CONFIG } from '../../core/services/api.config';

interface CategoryData {
  id: number;
  label: string;
  title: string;
  description: string;
  image: string;
  model?: string;
  accentColor: string;
}

@Component({
  selector: 'app-home',
  standalone: true,
  imports: [CommonModule, RouterLink],
  schemas: [CUSTOM_ELEMENTS_SCHEMA],
  templateUrl: './home.component.html',
  styleUrl: './home.component.css',
})
export class HomeComponent implements OnInit, OnDestroy, AfterViewInit {
  private http = inject(HttpClient);
  private platformId = inject(PLATFORM_ID);

  categories = signal<CategoryData[]>([]);
  activeCategory = signal<CategoryData | undefined>(undefined);
  hasError = signal<boolean>(false);
  isExiting = signal<boolean>(false);

  @ViewChildren('particle') particleElements!: QueryList<ElementRef>;

  private autoSlideInterval: any;
  private revealObserver?: IntersectionObserver;

  constructor() {
    // Reacciona automáticamente cada vez que activeCategory() cambie
    effect(() => {
      const category = this.activeCategory();
      if (category && isPlatformBrowser(this.platformId)) {
        // Añadimos transparencia al color HEX (66 = ~40% opacidad, 33 = ~20%)
        // Ejemplo: Si el color es #818cf8, la sombra será #818cf866
        const shadowDark = `${category.accentColor}66`;
        const shadowLight = `${category.accentColor}33`;
        
        document.documentElement.style.setProperty('--nav-shadow', shadowDark);
        document.documentElement.style.setProperty('--nav-shadow-light', shadowLight);
      }
    });
  }

  ngOnInit() {
    if (isPlatformBrowser(this.platformId)) {
      this.fetchCategories();
    }
  }

  ngAfterViewInit() {
    if (isPlatformBrowser(this.platformId)) {
      this.initScrollReveal();
    }
  }

  ngOnDestroy() {
    this.stopAutoSlide();
    this.revealObserver?.disconnect();
    // Limpiamos las variables al salir de la página de inicio
    if (isPlatformBrowser(this.platformId)) {
      document.documentElement.style.removeProperty('--nav-shadow');
      document.documentElement.style.removeProperty('--nav-shadow-light');
    }
  }

  /* ── Scroll Reveal (nuevo) ── */
  private initScrollReveal() {
    this.revealObserver = new IntersectionObserver(entries => {
      entries.forEach(e => {
        if (e.isIntersecting) {
          e.target.classList.add('visible');
        }
      });
    }, { threshold: 0.12 });

    document.querySelectorAll('.reveal').forEach(el => {
      this.revealObserver!.observe(el);
    });
  }

  /* ── API ── */
  fetchCategories() {
    this.hasError.set(false);
    this.http.get<CategoryData[]>(`${API_CONFIG.baseUrl}/categorias/home`)
      .subscribe({
        next: (data) => {
          if (data && data.length > 0) {
            this.categories.set(data);
            this.activeCategory.set(data[0]);
            this.startAutoSlide();
          } else {
            this.hasError.set(true);
          }
        },
        error: (err) => {
          console.error('Error cargando categorías:', err);
          this.hasError.set(true);
        }
      });
  }

  /* ── Auto slide ── */
  startAutoSlide() {
    this.stopAutoSlide();
    if (isPlatformBrowser(this.platformId)) {
      this.autoSlideInterval = setInterval(() => this.nextCategory(), 5000);
    }
  }

  stopAutoSlide() {
    if (this.autoSlideInterval) {
      clearInterval(this.autoSlideInterval);
      this.autoSlideInterval = null;
    }
  }

  resetTimer() {
    this.stopAutoSlide();
    this.startAutoSlide();
  }

  /* ── Navegación ── */
  nextCategory() {
    if (this.isExiting()) return;
    const current = this.activeCategory();
    const list = this.categories();
    if (!current || list.length === 0) return;
    this.isExiting.set(true);
    setTimeout(() => {
      const idx = list.findIndex(c => c.id === current.id);
      this.activeCategory.set(list[(idx + 1) % list.length]);
      this.isExiting.set(false);
    }, 600);
  }

  prevCategory() {
    if (this.isExiting()) return;
    const current = this.activeCategory();
    const list = this.categories();
    if (!current || list.length === 0) return;
    this.isExiting.set(true);
    setTimeout(() => {
      const idx = list.findIndex(c => c.id === current.id);
      this.activeCategory.set(list[(idx - 1 + list.length) % list.length]);
      this.isExiting.set(false);
    }, 600);
  }

  selectCategory(cat: CategoryData) {
    if (this.isExiting() || this.activeCategory()?.id === cat.id) return;
    this.isExiting.set(true);
    this.resetTimer();
    setTimeout(() => {
      this.activeCategory.set(cat);
      this.isExiting.set(false);
    }, 600);
  }

  /* ── Repulsión de partículas ── */
  @HostListener('document:mousemove', ['$event'])
  onMouseMove(e: MouseEvent) {
    if (!isPlatformBrowser(this.platformId) || !this.particleElements) return;
    const radius = 250;
    this.particleElements.forEach(el => {
      const rect = el.nativeElement.getBoundingClientRect();
      const px = rect.left + rect.width / 2;
      const py = rect.top + rect.height / 2;
      const dx = e.clientX - px;
      const dy = e.clientY - py;
      const dist = Math.sqrt(dx * dx + dy * dy);
      if (dist < radius) {
        const force = (radius - dist) / radius;
        el.nativeElement.style.translate = `${-dx * force * 0.8}px ${-dy * force * 0.8}px`;
      } else {
        el.nativeElement.style.translate = '0px 0px';
      }
    });
  }
}