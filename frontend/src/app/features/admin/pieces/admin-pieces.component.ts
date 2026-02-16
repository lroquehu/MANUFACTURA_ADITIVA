import { Component, signal, inject, OnInit, PLATFORM_ID } from '@angular/core';
import { CommonModule, isPlatformBrowser } from '@angular/common';
import { HttpClient } from '@angular/common/http';
import { FormsModule } from '@angular/forms';
import { API_CONFIG } from '../../../core/services/api.config'; // <--- 1. IMPORTAR

@Component({
  selector: 'app-admin-pieces',
  standalone: true,
  imports: [CommonModule, FormsModule],
  template: `
    <div class="pieces-container">
      <header class="page-header">
        <div>
          <h1>Gestión de Piezas</h1>
          <p class="subtitle">Administra el catálogo digital ({{ piezas().length }} items)</p>
        </div>
        <button class="btn-primary" (click)="openModal()">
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

      <div class="modal-backdrop" *ngIf="showModal" (click)="closeModal()">
        <div class="modal-content" (click)="$event.stopPropagation()">
          <div class="modal-header">
            <h2>Nueva Pieza</h2>
            <button class="close-btn" (click)="closeModal()">✕</button>
          </div>
          
          <form (ngSubmit)="onSubmit()">
            <div class="form-group">
              <label>Nombre de la Pieza</label>
              <input type="text" [(ngModel)]="newPiece.nombre" name="nombre" required placeholder="Ej: Vasija Ceremonial">
            </div>

            <div class="form-group">
              <label>Categoría</label>
              <select [(ngModel)]="newPiece.categoria_id" name="categoria_id" required>
                <option [ngValue]="null" disabled>Selecciona una categoría</option>
                <option *ngFor="let cat of categorias" [ngValue]="cat.id">{{ cat.label }}</option>
              </select>
            </div>

            <div class="form-group">
              <label>Descripción</label>
              <textarea [(ngModel)]="newPiece.descripcion" name="descripcion" rows="3" placeholder="Detalles históricos..."></textarea>
            </div>

            <div class="form-row">
              <div class="form-group">
                <label>Imagen Principal (JPG/PNG)</label>
                <input type="file" (change)="onFileSelected($event, 'imagen')" accept="image/*">
              </div>
              
              <div class="form-group">
                <label>Modelo 3D (.glb/.gltf)</label>
                <input type="file" (change)="onFileSelected($event, 'modelo')" accept=".glb,.gltf">
              </div>
            </div>

            <div class="form-group">
              <label>Estado</label>
              <select [(ngModel)]="newPiece.estado" name="estado">
                <option value="Borrador">Borrador</option>
                <option value="Publicado">Publicado</option>
              </select>
            </div>

            <div class="modal-actions">
              <button type="button" class="btn-secondary" (click)="closeModal()">Cancelar</button>
              <button type="submit" class="btn-primary" [disabled]="isSubmitting">
                {{ isSubmitting ? 'Guardando...' : 'Guardar Pieza' }}
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  `,
  styles: [`
    /* (Los estilos se quedan IGUAL) */
    :host { display: block; animation: fadeIn 0.5s ease-out; }
    .page-header { display: flex; justify-content: space-between; align-items: center; margin-bottom: 30px; }
    h1 { font-size: 2rem; margin: 0; color: var(--text-main); }
    .subtitle { color: var(--text-muted); margin-top: 5px; }
    .btn-primary { background: var(--primary); color: white; border: none; padding: 12px 24px; border-radius: 10px; font-weight: bold; cursor: pointer; transition: transform 0.2s; }
    .btn-primary:hover { transform: translateY(-2px); }
    .table-card { background: var(--bg-card); border: 1px solid var(--border-color); border-radius: 20px; overflow: hidden; }
    table { width: 100%; border-collapse: collapse; }
    th { text-align: left; color: var(--text-muted); padding: 20px; border-bottom: 1px solid var(--border-color); }
    td { padding: 20px; color: var(--text-main); border-bottom: 1px solid var(--border-color); }
    .badge { padding: 6px 12px; border-radius: 50px; font-size: 0.75rem; background: var(--bg-input); color: var(--text-muted); }
    .badge.published { color: #4ade80; background: rgba(74, 222, 128, 0.1); }
    .btn-icon { background: none; border: none; cursor: pointer; font-size: 1.1rem; }
    .modal-backdrop {
      position: fixed; top: 0; left: 0; right: 0; bottom: 0;
      background: rgba(0,0,0,0.6); backdrop-filter: blur(5px);
      display: flex; align-items: center; justify-content: center;
      z-index: 1000; animation: fadeIn 0.2s;
    }
    .modal-content {
      background: var(--bg-main); border: 1px solid var(--border-color);
      width: 100%; max-width: 600px; padding: 30px; border-radius: 20px;
      box-shadow: 0 20px 50px rgba(0,0,0,0.5);
    }
    .modal-header { display: flex; justify-content: space-between; margin-bottom: 20px; }
    .modal-header h2 { margin: 0; color: var(--text-main); }
    .close-btn { background: none; border: none; color: var(--text-muted); font-size: 1.5rem; cursor: pointer; }
    .form-group { margin-bottom: 20px; }
    .form-row { display: grid; grid-template-columns: 1fr 1fr; gap: 20px; }
    label { display: block; margin-bottom: 8px; color: var(--text-muted); font-size: 0.9rem; }
    input[type="text"], select, textarea {
      width: 100%; padding: 12px;
      background: var(--bg-input); border: 1px solid var(--border-color);
      color: var(--text-main); border-radius: 8px; box-sizing: border-box;
    }
    input[type="file"] { color: var(--text-muted); font-size: 0.9rem; }
    .modal-actions { display: flex; justify-content: flex-end; gap: 15px; margin-top: 30px; }
    .btn-secondary { background: transparent; color: var(--text-muted); border: 1px solid var(--border-color); padding: 10px 20px; border-radius: 8px; cursor: pointer; }
    @keyframes fadeIn { from { opacity: 0; } to { opacity: 1; } }
  `]
})
export class AdminPiecesComponent implements OnInit {
  http = inject(HttpClient);
  platformId = inject(PLATFORM_ID);
  
  piezas = signal<any[]>([]);
  showModal = false;
  isSubmitting = false;

  categorias = [
    { id: 1, label: 'Artes y Arqueología' },
    { id: 2, label: 'Textilería' },
    { id: 3, label: 'Gastronomía' },
    { id: 4, label: 'Joyería' }
  ];

  newPiece = {
    nombre: '',
    descripcion: '',
    categoria_id: null as number | null,
    estado: 'Borrador'
  };

  selectedImage: File | null = null;
  selectedModel: File | null = null;

  ngOnInit() {
    if (isPlatformBrowser(this.platformId)) {
      this.loadPiezas();
    }
  }

  loadPiezas() {
    // USAR CONFIGURACIÓN RELATIVA
    this.http.get<any[]>(`${API_CONFIG.adminUrl}/piezas`)
      .subscribe(data => this.piezas.set(data));
  }

  openModal() { this.showModal = true; }
  closeModal() { this.showModal = false; this.resetForm(); }

  onFileSelected(event: any, type: 'imagen' | 'modelo') {
    const file = event.target.files[0];
    if (type === 'imagen') this.selectedImage = file;
    if (type === 'modelo') this.selectedModel = file;
  }

  onSubmit() {
    if (!this.newPiece.nombre || !this.newPiece.categoria_id) {
      alert('Nombre y Categoría son obligatorios');
      return;
    }

    this.isSubmitting = true;
    const formData = new FormData();
    formData.append('nombre', this.newPiece.nombre);
    formData.append('descripcion', this.newPiece.descripcion);
    formData.append('categoria_id', this.newPiece.categoria_id!.toString());
    formData.append('estado', this.newPiece.estado);

    if (this.selectedImage) formData.append('imagen', this.selectedImage);
    if (this.selectedModel) formData.append('modelo', this.selectedModel);

    // USAR CONFIGURACIÓN RELATIVA
    this.http.post(`${API_CONFIG.adminUrl}/piezas`, formData)
      .subscribe({
        next: () => {
          this.loadPiezas();
          this.closeModal();
          this.isSubmitting = false;
        },
        error: (err) => {
          console.error(err);
          alert('Error al guardar la pieza');
          this.isSubmitting = false;
        }
      });
  }

  resetForm() {
    this.newPiece = { nombre: '', descripcion: '', categoria_id: null, estado: 'Borrador' };
    this.selectedImage = null;
    this.selectedModel = null;
  }

  deletePieza(id: number) {
    if (!confirm('¿Borrar pieza?')) return;
    
    // USAR CONFIGURACIÓN RELATIVA
    this.http.delete(`${API_CONFIG.adminUrl}/piezas/${id}`)
      .subscribe(() => this.loadPiezas());
  }
}