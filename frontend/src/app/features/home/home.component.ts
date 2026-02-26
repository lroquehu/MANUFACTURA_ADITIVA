import { Component, signal, inject, OnInit, OnDestroy, PLATFORM_ID, CUSTOM_ELEMENTS_SCHEMA, ViewChildren, QueryList, ElementRef, HostListener } from '@angular/core';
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
export class HomeComponent implements OnInit, OnDestroy {
  private http = inject(HttpClient);
  private platformId = inject(PLATFORM_ID);

  categories = signal<CategoryData[]>([]);
  activeCategory = signal<CategoryData | undefined>(undefined);
  hasError = signal<boolean>(false);
  isExiting = signal<boolean>(false);

  @ViewChildren('particle') particleElements!: QueryList<ElementRef>;
  
  private autoSlideInterval: any;

  ngOnInit() {
    if (isPlatformBrowser(this.platformId)) {
      this.fetchCategories();
    }
  }

  ngOnDestroy() {
    this.stopAutoSlide();
  }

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
            this.hasError.set(true); // O manejar lista vacía
          }
        },
        error: (err) => {
          console.error('Error cargando categorías:', err);
          this.hasError.set(true);
        }
      });
  }

  startAutoSlide() {
    this.stopAutoSlide(); // Limpiar existente por si acaso
    if (isPlatformBrowser(this.platformId)) {
      this.autoSlideInterval = setInterval(() => {
        this.nextCategory();
      }, 5000);
    }
  }

  stopAutoSlide() {
    if (this.autoSlideInterval) {
      clearInterval(this.autoSlideInterval);
      this.autoSlideInterval = null;
    }
  }

  // Reinicia el timer cuando el usuario interactúa manualmente
  resetTimer() {
    this.stopAutoSlide();
    this.startAutoSlide();
  }

  nextCategory() {
    if (this.isExiting()) return; // Evitar doble clic durante animación

    const current = this.activeCategory();
    const list = this.categories();
    if (!current || list.length === 0) return;

    this.isExiting.set(true);

    setTimeout(() => {
      const currentIndex = list.findIndex(c => c.id === current.id);
      const nextIndex = (currentIndex + 1) % list.length;
      this.activeCategory.set(list[nextIndex]);
      this.isExiting.set(false);
    }, 600); // Debe coincidir con la duración de la animación CSS
  }

  prevCategory() {
    if (this.isExiting()) return;

    const current = this.activeCategory();
    const list = this.categories();
    if (!current || list.length === 0) return;

    this.isExiting.set(true);

    setTimeout(() => {
      const currentIndex = list.findIndex(c => c.id === current.id);
      const prevIndex = (currentIndex - 1 + list.length) % list.length;
      this.activeCategory.set(list[prevIndex]);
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

  @HostListener('document:mousemove', ['$event'])
  onMouseMove(e: MouseEvent) {
    if (!isPlatformBrowser(this.platformId) || !this.particleElements) return;

    const mouseX = e.clientX;
    const mouseY = e.clientY;
    const radius = 250; // Radio de repulsión en píxeles

    this.particleElements.forEach(el => {
      const rect = el.nativeElement.getBoundingClientRect();
      const particleX = rect.left + rect.width / 2;
      const particleY = rect.top + rect.height / 2;

      const dx = mouseX - particleX;
      const dy = mouseY - particleY;
      const distance = Math.sqrt(dx * dx + dy * dy);

      if (distance < radius) {
        const force = (radius - distance) / radius; // 0 a 1
        const moveX = -dx * force * 0.8; // Invertimos dirección para repeler
        const moveY = -dy * force * 0.8;
        
        // Usamos 'translate' para no sobrescribir la animación 'transform' del CSS
        el.nativeElement.style.translate = `${moveX}px ${moveY}px`;
      } else {
        el.nativeElement.style.translate = '0px 0px';
      }
    });
  }
}