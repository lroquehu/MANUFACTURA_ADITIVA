import { Component, signal, inject, OnInit, PLATFORM_ID } from '@angular/core';
import { CommonModule, isPlatformBrowser } from '@angular/common';
import { HttpClient } from '@angular/common/http';
import { FormsModule } from '@angular/forms';
import { API_CONFIG } from '../../../core/services/api.config';
import { AuthService } from '../../../core/services/auth.service';
import { ToastService } from '../../../core/services/toast.service';

@Component({
  selector: 'app-admin-categories',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './admin-categories.component.html',
  styleUrl: './admin-categories.component.css'
})
export class AdminCategoriesComponent implements OnInit {
  http = inject(HttpClient);
  platformId = inject(PLATFORM_ID);
  authService = inject(AuthService);
  toastService = inject(ToastService);
  
  categorias = signal<any[]>([]);
  showModal = false;
  isSubmitting = false;
  editingId: number | null = null;
  showDeleteModal = false;
  categoryToDeleteId: number | null = null;
  isAdmin = this.authService.isAdmin;

  newCategory = {
    nombre: '',
    descripcion: ''
  };

  ngOnInit() {
    if (isPlatformBrowser(this.platformId)) {
      this.loadCategorias();
    }
  }

  loadCategorias() {
    this.http.get<any[]>(`${API_CONFIG.adminUrl}/categorias`)
      .subscribe({
        next: (data) => this.categorias.set(data),
        error: (err) => console.error('Error cargando categorías:', err)
      });
  }

  openModal(categoria: any | null) { 
    this.showModal = true; 
    if (categoria) {
      // MODO EDICIÓN
      this.editingId = categoria.id;
      this.newCategory = {
        nombre: categoria.nombre,
        descripcion: categoria.descripcion
      };
    } else {
      // MODO CREACIÓN
      this.editingId = null;
      this.resetForm();
    }
  }

  closeModal() { 
    this.showModal = false; 
    this.resetForm(); 
    this.editingId = null;
  }

  onSubmit() {
    if (!this.newCategory.nombre) {
      this.toastService.show('El nombre es obligatorio', 'error');
      return;
    }

    this.isSubmitting = true;
    const payload = { ...this.newCategory };

    if (this.editingId) {
      // ACTUALIZAR (PUT)
      this.http.put(`${API_CONFIG.adminUrl}/categorias/${this.editingId}`, payload)
        .subscribe({
          next: () => this.handleSuccess(),
          error: (err) => this.handleError(err)
        });
    } else {
      // CREAR (POST)
      this.http.post(`${API_CONFIG.adminUrl}/categorias`, payload)
        .subscribe({
          next: () => this.handleSuccess(),
          error: (err) => this.handleError(err)
        });
    }
  }

  handleSuccess() {
    this.loadCategorias();
    this.toastService.show(this.editingId ? 'Categoría actualizada' : 'Categoría creada', 'success');
    this.closeModal();
    this.isSubmitting = false;
  }

  handleError(err: any) {
    console.error(err);
    this.toastService.show('Error al guardar la categoría', 'error');
    this.isSubmitting = false;
  }

  resetForm() {
    this.newCategory = { nombre: '', descripcion: '' };
  }

  openDeleteModal(id: number) {
    this.categoryToDeleteId = id;
    this.showDeleteModal = true;
  }

  closeDeleteModal() {
    this.showDeleteModal = false;
    this.categoryToDeleteId = null;
  }

  confirmDelete() {
    if (this.categoryToDeleteId) {
      this.http.delete(`${API_CONFIG.adminUrl}/categorias/${this.categoryToDeleteId}`)
        .subscribe({
          next: () => {
            this.loadCategorias();
            this.closeDeleteModal();
          },
          error: (err) => {
            this.toastService.show('Error al eliminar. Puede tener piezas asociadas.', 'error');
            this.closeDeleteModal();
          }
        });
    }
  }
}