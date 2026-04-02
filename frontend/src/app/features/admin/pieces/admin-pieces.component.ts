import { Component, signal, inject, OnInit, PLATFORM_ID, computed } from '@angular/core';
import { CommonModule, isPlatformBrowser } from '@angular/common';
import { HttpClient } from '@angular/common/http';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { API_CONFIG } from '../../../core/services/api.config'; // <--- 1. IMPORTAR
import { AuthService } from '../../../core/services/auth.service';
import { ToastService } from '../../../core/services/toast.service';

@Component({
  selector: 'app-admin-pieces',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterLink],
  templateUrl: './admin-pieces.component.html',
  styleUrl: './admin-pieces.component.css'
})
export class AdminPiecesComponent implements OnInit {
  http = inject(HttpClient);
  route = inject(ActivatedRoute);
  platformId = inject(PLATFORM_ID);
  authService = inject(AuthService);
  toastService = inject(ToastService);
  
  piezas = signal<any[]>([]);
  searchTerm = signal(''); // Término de búsqueda
  filterStatus = signal('TODOS'); // Filtro de estado
  currentPage = signal(1);
  itemsPerPage = signal(5); // Cantidad de piezas por página
  isAdmin = this.authService.isAdmin; // Conectamos directamente a la señal del servicio

  // Lista filtrada automáticamente
  filteredPiezas = computed(() => {
    const term = this.searchTerm().toLowerCase();
    const status = this.filterStatus();

    return this.piezas().filter(p => {
      const matchesTerm = p.nombre.toLowerCase().includes(term) || (p.categoria_nombre && p.categoria_nombre.toLowerCase().includes(term));
      const matchesStatus = status === 'TODOS' || p.estado === status;
      return matchesTerm && matchesStatus;
    });
  });

  // Lista PAGINADA (Subconjunto de la filtrada)
  paginatedPiezas = computed(() => {
    const start = (this.currentPage() - 1) * this.itemsPerPage();
    return this.filteredPiezas().slice(start, start + this.itemsPerPage());
  });

  totalPages = computed(() => {
    return Math.ceil(this.filteredPiezas().length / this.itemsPerPage()) || 1;
  });

  nextPage() {
    if (this.currentPage() < this.totalPages()) this.currentPage.update(c => c + 1);
  }

  prevPage() {
    if (this.currentPage() > 1) this.currentPage.update(c => c - 1);
  }

  showModal = false;
  isSubmitting = false;
  editingId: number | null = null; // ID de la pieza que se está editando
  showDeleteModal = false;
  pieceToDeleteId: number | null = null;

  categorias = signal<any[]>([]);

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
      this.loadCategorias();
      
      // Si venimos del dashboard con ?crear=true, abrimos el modal
      this.route.queryParams.subscribe(params => {
        if (params['crear'] === 'true') {
          this.openModal(null);
        }
      });
    }
  }

  loadPiezas() {
    // USAR CONFIGURACIÓN RELATIVA
    this.http.get<any[]>(`${API_CONFIG.adminUrl}/piezas`)
      .subscribe(data => {
        this.piezas.set(data.map(p => ({ ...p, imageError: false })));

        // Verificar si hay una petición de edición en la URL (?editar=123)
        const params = this.route.snapshot.queryParams;
        if (params['editar']) {
          const idEditar = Number(params['editar']);
          const piezaEncontrada = data.find(p => p.id === idEditar);
          if (piezaEncontrada) this.openModal(piezaEncontrada);
        }
      });
  }

  loadCategorias() {
    this.http.get<any[]>(`${API_CONFIG.adminUrl}/categorias`)
      .subscribe({
        next: (data) => this.categorias.set(data),
        error: (err) => console.error('Error cargando categorías:', err)
      });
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
      this.toastService.show('Nombre y Categoría son obligatorios', 'error');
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
    this.toastService.show(this.editingId ? 'Pieza actualizada correctamente' : 'Pieza creada con éxito', 'success');
    this.closeModal();
    this.isSubmitting = false;
  }

  handleError(err: any) {
    console.error(err);
    this.toastService.show('Error al guardar la pieza', 'error');
    this.isSubmitting = false;
  }

  resetForm() {
    this.newPiece = { nombre: '', descripcion: '', categoria_id: null, estado: 'OCULTO' };
    this.selectedImage = null;
    this.selectedModel = null;
  }

  openDeleteModal(id: number) {
    this.pieceToDeleteId = id;
    this.showDeleteModal = true;
  }

  closeDeleteModal() {
    this.showDeleteModal = false;
    this.pieceToDeleteId = null;
  }

  confirmDelete() {
    if (this.pieceToDeleteId) {
      this.http.delete(`${API_CONFIG.adminUrl}/piezas/${this.pieceToDeleteId}`)
        .subscribe({
          next: () => {
            this.loadPiezas();
            this.closeDeleteModal();
          },
          error: (err) => {
            console.error(err);
            this.toastService.show('Error al eliminar la pieza', 'error');
            this.closeDeleteModal();
          }
        });
    }
  }

  handleImageError(pieza: any) {
    pieza.imageError = true;
  }

  getPublishedCount(): number {
    return this.piezas().filter(p => p.estado === 'PUBLICADO').length;
  }

  getHiddenCount(): number {
    return this.piezas().filter(p => p.estado === 'OCULTO').length;
  }
}