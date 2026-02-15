import { Component, signal, inject, OnInit, PLATFORM_ID } from '@angular/core';
import { CommonModule, isPlatformBrowser } from '@angular/common';
import { HttpClient } from '@angular/common/http';
import { RouterLink } from '@angular/router';

@Component({
  selector: 'app-admin-pieces',
  standalone: true,
  imports: [CommonModule, RouterLink],
  template: `
    <div class="pieces-container">
      <header class="page-header">
        <div>
          <h1>Gestión de Piezas</h1>
          <p class="subtitle">Administra el catálogo digital ({{ piezas().length }} items)</p>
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
                <td class="id-col">#{{ pieza.id }}</td>
                <td>
                  <div class="name-cell">
                    <strong>{{ pieza.nombre }}</strong>
                    <span class="date">{{ pieza.creado_en | date:'mediumDate' }}</span>
                  </div>
                </td>
                <td>{{ pieza.categoria_nombre || 'Sin Asignar' }}</td>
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
                <td colspan="5" class="empty-state">
                  No hay piezas registradas. ¡Crea la primera!
                </td>
              </tr>
            }
          </tbody>
        </table>
      </div>
    </div>
  `,
  styles: [`
    :host { display: block; animation: fadeIn 0.5s ease-out; }
    
    .page-header { display: flex; justify-content: space-between; align-items: center; margin-bottom: 30px; }
    h1 { font-size: 2rem; margin: 0; color: var(--text-main); }
    .subtitle { color: var(--text-muted); margin-top: 5px; }
    
    .btn-primary { background: var(--primary); color: white; border: none; padding: 12px 24px; border-radius: 10px; font-weight: bold; cursor: pointer; transition: transform 0.2s; }
    .btn-primary:hover { transform: translateY(-2px); box-shadow: 0 5px 15px rgba(0,0,0,0.2); }

    .table-card { background: var(--bg-card); border: 1px solid var(--border-color); border-radius: 20px; padding: 0; overflow: hidden; }
    table { width: 100%; border-collapse: collapse; }
    
    th { text-align: left; color: var(--text-muted); padding: 20px; border-bottom: 1px solid var(--border-color); font-size: 0.85rem; text-transform: uppercase; letter-spacing: 1px; }
    td { padding: 20px; color: var(--text-main); border-bottom: 1px solid var(--border-color); vertical-align: middle; }
    tr:last-child td { border-bottom: none; }
    tr:hover td { background: var(--bg-input); }

    .id-col { color: var(--text-muted); font-family: monospace; }
    .name-cell { display: flex; flex-direction: column; }
    .date { font-size: 0.75rem; color: var(--text-muted); margin-top: 4px; }
    
    .badge { padding: 6px 12px; border-radius: 50px; font-size: 0.75rem; font-weight: 700; background: var(--bg-input); color: var(--text-muted); }
    .badge.published { color: #4ade80; background: rgba(74, 222, 128, 0.1); border: 1px solid rgba(74, 222, 128, 0.2); }
    .badge.draft { color: #94a3b8; background: rgba(148, 163, 184, 0.1); }
    
    .actions { display: flex; gap: 10px; }
    .btn-icon { background: none; border: none; cursor: pointer; font-size: 1.1rem; padding: 8px; border-radius: 8px; transition: background 0.2s; }
    .btn-icon:hover { background: var(--bg-input); }
    .btn-icon.danger:hover { background: rgba(239, 68, 68, 0.1); color: #ef4444; }
    
    .empty-state { text-align: center; padding: 40px; color: var(--text-muted); }

    @keyframes fadeIn { from { opacity: 0; transform: translateY(10px); } to { opacity: 1; transform: translateY(0); } }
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
    // IMPORTANTE: Asegúrate de que API_CONFIG apunte a tu backend correcto
    // Por ahora uso la URL directa para asegurar que funciona en local
    this.http.get<any[]>('http://localhost:4000/api/admin/piezas')
      .subscribe({
        next: (data) => this.piezas.set(data),
        error: (e) => console.error('Error cargando piezas:', e)
      });
  }

  deletePieza(id: number) {
    if (!confirm('¿Estás seguro de que deseas eliminar esta pieza permanentemente?')) return;

    this.http.delete(`http://localhost:4000/api/admin/piezas/${id}`)
      .subscribe({
        next: () => {
          this.loadPiezas(); // Recargar lista
        },
        error: (e) => alert('Error al eliminar la pieza')
      });
  }
}