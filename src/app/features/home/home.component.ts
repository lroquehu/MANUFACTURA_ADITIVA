import { Component, signal, inject, OnInit, PLATFORM_ID, CUSTOM_ELEMENTS_SCHEMA } from '@angular/core';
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
export class HomeComponent implements OnInit {
  private http = inject(HttpClient);
  private platformId = inject(PLATFORM_ID);

  categories = signal<CategoryData[]>([]);
  activeCategory = signal<CategoryData | undefined>(undefined);

  ngOnInit() {
    if (isPlatformBrowser(this.platformId)) {
      this.fetchCategories();
    }
  }

  fetchCategories() {
    this.http.get<CategoryData[]>(`${API_CONFIG.baseUrl}/categorias/home`)
      .subscribe({
        next: (data) => {
          if (data && data.length > 0) {
            this.categories.set(data);
            this.activeCategory.set(data[0]); 
          }
        },
        error: (err) => console.error('Error cargando categorías:', err)
      });
  }

  selectCategory(cat: CategoryData) {
    this.activeCategory.set(cat);
  }
}