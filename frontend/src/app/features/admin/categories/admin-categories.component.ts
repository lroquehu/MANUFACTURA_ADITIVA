import { Component, signal, inject, OnInit, PLATFORM_ID } from '@angular/core';
import { CommonModule, isPlatformBrowser } from '@angular/common';
import { HttpClient } from '@angular/common/http';
import { FormsModule } from '@angular/forms';
import { API_CONFIG } from '../../../core/services/api.config';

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
  
  categorias = signal<any[]>([]);
  showModal = false;
  isSubmitting = false;
  editingId: number | null = null;
  showDeleteModal = false;
  categoryToDeleteId: number | null = null;
  isAdmin = signal(false);

  newCategory = {
    nombre: '',
    descripcion: ''
  };

  ngOnInit() {
    if (isPlatformBrowser(this.platformId)) {
      this.loadCategorias();
      
      const userStr = localStorage.getItem('user');
      if (userStr) {
        const user = JSON.parse(userStr);
        this.isAdmin.set(user.role === 'ADMIN');
      }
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
      alert('El nombre es obligatorio');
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
    this.closeModal();
    this.isSubmitting = false;
  }

  handleError(err: any) {
    console.error(err);
    alert('Error al guardar la categoría');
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
            alert('Error al eliminar.');
            this.closeDeleteModal();
          }
        });
    }
  }
}