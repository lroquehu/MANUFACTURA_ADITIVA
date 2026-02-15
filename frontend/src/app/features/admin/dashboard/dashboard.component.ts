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
  stats = signal([
    { label: 'Total Piezas', value: 124, change: '+12%' },
    { label: 'Categorías', value: 8, change: '0%' },
    { label: 'Visitas Mes', value: '3.2k', change: '+24%' },
    { label: 'Descargas 3D', value: 856, change: '+5%' },
  ]);
}