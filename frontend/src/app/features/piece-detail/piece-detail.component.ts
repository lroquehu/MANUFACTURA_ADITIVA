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
  selectedFile = signal<any>(null);
  
  // Estados para el zoom y movimiento de imagen
  zoom = signal(1);
  position = signal({ x: 0, y: 0 });
  isDragging = false;
  startMousePos = { x: 0, y: 0 };

  ngOnInit() {
    if (isPlatformBrowser(this.platformId)) {
      const id = this.route.snapshot.paramMap.get('id');
      if (id) {
        this.http.get<any>(`${API_CONFIG.baseUrl}/piezas/${id}`)
          .subscribe({
            next: (data) => {
              this.piece.set(data);
              // Seleccionar el primer archivo por defecto (preferiblemente el modelo 3D si existe)
              if (data.archivos && data.archivos.length > 0) {
                const initial = data.archivos.find((a: any) => a.es_modelo) || data.archivos[0];
                this.selectedFile.set(initial);
              }
            },
            error: (err) => console.error('Error cargando pieza:', err)
          });
      }
    }
  }

  selectFile(file: any) {
    this.selectedFile.set(file);
    this.resetZoom();
  }

  resetZoom() {
    this.zoom.set(1);
    this.position.set({ x: 0, y: 0 });
  }

  onWheel(event: WheelEvent) {
    if (this.selectedFile()?.es_modelo) return;
    event.preventDefault();
    const delta = event.deltaY > 0 ? -0.2 : 0.2;
    const newZoom = Math.min(Math.max(this.zoom() + delta, 1), 4);
    this.zoom.set(newZoom);
    if (newZoom === 1) this.position.set({ x: 0, y: 0 });
  }

  onMouseDown(event: MouseEvent) {
    if (this.zoom() <= 1 || this.selectedFile()?.es_modelo) return;
    this.isDragging = true;
    this.startMousePos = { x: event.clientX - this.position().x, y: event.clientY - this.position().y };
  }

  onMouseMove(event: MouseEvent) {
    if (!this.isDragging) return;
    event.preventDefault();
    this.position.set({
      x: event.clientX - this.startMousePos.x,
      y: event.clientY - this.startMousePos.y
    });
  }

  onMouseUp() {
    this.isDragging = false;
  }

  downloadModel(url: string) {
    if (!url) return;
    window.open(url, '_blank');
  }
}