import { Component, signal, inject, OnInit, PLATFORM_ID } from '@angular/core';
import { CommonModule, isPlatformBrowser } from '@angular/common';
import { RouterLink } from '@angular/router';
import { HttpClient } from '@angular/common/http';

@Component({
  selector: 'app-admin-pieces',
  standalone: true,
  imports: [CommonModule, RouterLink],
  template: `
    <div class="admin-container">
      <header class="page-header">
        <div>
          <h1>Gestión de Piezas</h1>
          <p class="subtitle">Administra el catálogo digital</p>
        </div>
        <button class="btn-primary">
          + Nueva Pieza
        </button>
      </header>

      <div class="table-card">
        <table>
          <thead>
            <tr>
              <th>ID</th>
              <th>Nombre</th>
              <th>Categoría</th>
              <th>Estado</th>
              <th>Acciones</th>
            </tr>
          </thead>
          <tbody>
            @for (pieza of piezas(); track pieza.id) {
              <tr>
                <td>#{{ pieza.id }}</td>
                <td>
                  <div class="name-cell">
                    <strong>{{ pieza.nombre }}</strong>
                    <span class="date">{{ pieza.creado_en | date:'shortDate' }}</span>
                  </div>
                </td>
                <td>{{ pieza.categoria_nombre || 'Sin categoría' }}</td>
                <td>
                  <span class="badge" 
                    [class.published]="pieza.estado === 'Publicado'"
                    [class.draft]="pieza.estado === 'Borrador'">
                    {{ pieza.estado }}
                  </span>
                </td>
                <td>
                  <div class="actions">
                    <button class="btn-icon" title="Editar">✏️</button>
                    <button class="btn-icon danger" (click)="deletePieza(pieza.id)" title="Eliminar">🗑️</button>
                  </div>
                </td>
              </tr>
            } @empty {
              <tr>
                <td colspan="5" class="empty-state">No hay piezas registradas.</td>
              </tr>
            }
          </tbody>
        </table>
      </div>
    </div>
  `,
  styles: [`
    /* Reutilizando estilos base de tu Dashboard para consistencia */
    .admin-container { padding: 40px; }
    .page-header { display: flex; justify-content: space-between; align-items: center; margin-bottom: 30px; }
    h1 { font-size: 2rem; margin: 0; color: var(--text-main); }
    .subtitle { color: var(--text-muted); margin-top: 5px; }
    
    .table-card { background: var(--bg-card); border: 1px solid var(--border-color); border-radius: 20px; padding: 20px; overflow: hidden; }
    table { width: 100%; border-collapse: collapse; }
    th { text-align: left; color: var(--text-muted); padding: 15px; border-bottom: 1px solid var(--border-color); }
    td { padding: 15px; color: var(--text-main); border-bottom: 1px solid var(--border-color); }
    
    .btn-primary { background: var(--primary); color: white; border: none; padding: 12px 24px; border-radius: 10px; font-weight: bold; cursor: pointer; }
    .badge { padding: 4px 10px; border-radius: 50px; font-size: 0.75rem; background: var(--bg-input); }
    .badge.published { color: #4ade80; background: rgba(74, 222, 128, 0.1); }
    .badge.draft { color: #94a3b8; }
    
    .btn-icon { background: none; border: none; cursor: pointer; font-size: 1.2rem; margin-right: 10px; transition: transform 0.2s; }
    .btn-icon:hover { transform: scale(1.2); }
    .btn-icon.danger:hover { filter: drop-shadow(0 0 5px red); }
  `]
})
export class AdminPiecesComponent implements OnInit {
  http = inject(HttpClient);
  platformId = inject(PLATFORM_ID);
  piezas = signal<any[]>([]);

  ngOnInit() {
    if (isPlatformBrowser(this.platformId)) {
      this.loadPiezas();
    }
  }

  loadPiezas() {
    // Usamos la nueva ruta admin que creamos arriba
    this.http.get<any[]>('http://localhost:4000/api/admin/piezas')
      .subscribe({
        next: (data) => this.piezas.set(data),
        error: (e) => console.error(e)
      });
  }

  deletePieza(id: number) {
    if(!confirm('¿Estás seguro de eliminar esta pieza?')) return;

    this.http.delete(`http://localhost:4000/api/admin/piezas/${id}`)
      .subscribe({
        next: () => this.loadPiezas(), // Recargar tabla
        error: (e) => alert('Error al eliminar')
      });
  }
}