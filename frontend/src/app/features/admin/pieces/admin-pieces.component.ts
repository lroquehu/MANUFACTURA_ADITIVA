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
        <button class="btn-primary" (click)="openModal(null)">
          + Nueva Pieza
        </button>
      </header>

      <div class="table-card">
        <table>
          <thead>
            <tr>
              <th>Imagen</th>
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
                <td class="img-col">
                  <div class="thumb-wrapper">
                    <img [src]="pieza.imagen || 'assets/img/placeholder.jpg'" alt="img" class="thumb">
                  </div>
                </td>
                <td class="id-col">#{{ pieza.id }}</td>
                <td>
                  <div class="name-cell">
                    <strong>{{ pieza.nombre }}</strong>
                    <!-- FECHA ABAJITO DEL NOMBRE -->
                    <small class="date-sub">Subido: {{ pieza.creado_en | date:'shortDate' }}</small>
                  </div>
                </td>
                <td>{{ pieza.categoria_nombre || 'Sin Asignar' }}</td>
                <td>
                  <span class="badge" 
                    [class.published]="pieza.estado === 'PUBLICADO'"
                    [class.hidden]="pieza.estado === 'OCULTO'">
                    {{ pieza.estado }}
                  </span>
                </td>
                <td>
                  <div class="actions">
                    <button class="btn-icon edit" (click)="openModal(pieza)" title="Editar">✏️</button>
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
            <h2>{{ editingId ? 'Editar Pieza' : 'Nueva Pieza' }}</h2>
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
                <small *ngIf="editingId" class="hint">Deja vacío para mantener el actual</small>
              </div>
            </div>

            <div class="form-group">
              <label>Estado</label>
              <select [(ngModel)]="newPiece.estado" name="estado">
                <option value="OCULTO">OCULTO</option>
                <option value="PUBLICADO">PUBLICADO</option>
              </select>
            </div>

            <div class="modal-actions">
              <button type="button" class="btn-secondary" (click)="closeModal()">Cancelar</button>
              <button type="submit" class="btn-primary" [disabled]="isSubmitting">
                {{ isSubmitting ? 'Guardando...' : (editingId ? 'Actualizar' : 'Crear Pieza') }}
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
    td { padding: 15px 20px; color: var(--text-main); border-bottom: 1px solid var(--border-color); vertical-align: middle; }
    
    /* Estilos nuevos para Imagen y Fecha */
    .thumb { width: 50px; height: 50px; object-fit: cover; border-radius: 8px; background: #333; }
    .name-cell { display: flex; flex-direction: column; gap: 4px; }
    .date-sub { font-size: 0.75rem; color: var(--text-muted); }
    .hint { font-size: 0.75rem; color: var(--text-muted); display: block; margin-top: 4px; }

    /* BADGES: Ancho fijo y alineación centrada para evitar descuadres */
    .badge { display: inline-block; min-width: 90px; text-align: center; padding: 6px 12px; border-radius: 50px; font-size: 0.75rem; font-weight: 600; background: var(--bg-input); color: var(--text-muted); border: 1px solid transparent; }
    .badge.published { color: #4ade80; background: rgba(74, 222, 128, 0.1); }
    .badge.hidden { color: #94a3b8; background: rgba(148, 163, 184, 0.1); border-color: #334155; }
    .btn-icon { background: none; border: none; cursor: pointer; font-size: 1.2rem; padding: 5px; transition: transform 0.2s; }
    .btn-icon:hover { transform: scale(1.2); }
    .btn-icon.edit { margin-right: 10px; }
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
  editingId: number | null = null; // ID de la pieza que se está editando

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
    estado: 'OCULTO'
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

  openModal(pieza: any | null) { 
    this.showModal = true; 
    if (pieza) {
      // MODO EDICIÓN: Cargar datos
      this.editingId = pieza.id;
      this.newPiece = {
        nombre: pieza.nombre,
        descripcion: pieza.descripcion,
        categoria_id: pieza.categoria_id,
        estado: pieza.estado
      };
    } else {
      // MODO CREACIÓN: Limpiar
      this.editingId = null;
      this.resetForm();
    }
  }

  closeModal() { 
    this.showModal = false; 
    this.resetForm(); 
    this.editingId = null;
  }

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

    if (this.editingId) {
      // ACTUALIZAR (PUT)
      this.http.put(`${API_CONFIG.adminUrl}/piezas/${this.editingId}`, formData)
        .subscribe({
          next: () => this.handleSuccess(),
          error: (err) => this.handleError(err)
        });
    } else {
      // CREAR (POST)
      this.http.post(`${API_CONFIG.adminUrl}/piezas`, formData)
        .subscribe({
          next: () => this.handleSuccess(),
          error: (err) => this.handleError(err)
        });
    }
  }

  handleSuccess() {
    this.loadPiezas();
    this.closeModal();
    this.isSubmitting = false;
  }

  handleError(err: any) {
    console.error(err);
    alert('Error al guardar la pieza');
    this.isSubmitting = false;
  }

  resetForm() {
    this.newPiece = { nombre: '', descripcion: '', categoria_id: null, estado: 'OCULTO' };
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