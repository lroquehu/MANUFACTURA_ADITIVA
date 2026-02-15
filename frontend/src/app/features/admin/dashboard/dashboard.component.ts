import { Component, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';

@Component({
  selector: 'app-dashboard',
  standalone: true,
  imports: [CommonModule, RouterLink],
  templateUrl: './dashboard.component.html',
  styleUrl: './dashboard.component.css'
})
export class DashboardComponent {
  // Simulación de datos (luego esto vendrá de tu API)
  stats = signal([
    { label: 'Total Piezas', value: 124, icon: 'box', change: '+12%' },
    { label: 'Categorías', value: 8, icon: 'category', change: '0%' },
    { label: 'Visitas Mes', value: '3.2k', icon: 'users', change: '+24%' },
    { label: 'Descargas 3D', value: 856, icon: 'download', change: '+5%' },
  ]);

  recentPieces = signal([
    { id: 1, nombre: 'Vasija Ceremonial', categoria: 'Arqueología', estado: 'Publicado', fecha: '2026-02-14' },
    { id: 2, nombre: 'Telar Paracas', categoria: 'Textilería', estado: 'Revisión', fecha: '2026-02-13' },
    { id: 3, nombre: 'Kero Colonial', categoria: 'Arqueología', estado: 'Borrador', fecha: '2026-02-10' },
    { id: 4, nombre: 'Mortero de Piedra', categoria: 'Utensilios', estado: 'Publicado', fecha: '2026-02-08' },
  ]);

  menuItems = [
    { label: 'Dashboard', route: '/admin/dashboard', active: true },
    { label: 'Piezas', route: '/admin/piezas', active: false },
    { label: 'Categorías', route: '/admin/categorias', active: false },
    { label: 'Usuarios', route: '/admin/usuarios', active: false },
    { label: 'Configuración', route: '/admin/settings', active: false },
  ];

  logout() {
    // Aquí iría la lógica de logout (limpiar token, etc.)
    console.log('Cerrando sesión...');
  }
}