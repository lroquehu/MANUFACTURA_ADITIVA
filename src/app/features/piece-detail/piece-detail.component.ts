import { Component, inject, signal, OnInit, PLATFORM_ID, CUSTOM_ELEMENTS_SCHEMA } from '@angular/core';
import { CommonModule, isPlatformBrowser } from '@angular/common'; 
import { ActivatedRoute, RouterLink } from '@angular/router';
import { HttpClient } from '@angular/common/http';
import { API_CONFIG } from '../../core/services/api.config';

@Component({
  selector: 'app-piece-detail',
  standalone: true,
  imports: [CommonModule, RouterLink],
  schemas: [CUSTOM_ELEMENTS_SCHEMA],
  templateUrl: './piece-detail.component.html',
  styleUrl: './piece-detail.component.css'
})
export class PieceDetailComponent implements OnInit {
  private route = inject(ActivatedRoute);
  private http = inject(HttpClient);
  private platformId = inject(PLATFORM_ID); 
  
  piece = signal<any>(null);

  ngOnInit() {
    if (isPlatformBrowser(this.platformId)) {
      const id = this.route.snapshot.paramMap.get('id');
      if (id) {
        this.http.get<any>(`${API_CONFIG.baseUrl}/piezas/${id}`)
          .subscribe({
            next: (data) => this.piece.set(data),
            error: (err) => console.error('Error cargando pieza:', err)
          });
      }
    }
  }

  downloadModel(url: string) {
    if (!url) return;
    window.open(url, '_blank');
  }
}