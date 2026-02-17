import { Component, OnInit, inject, PLATFORM_ID, signal } from '@angular/core';
import { CommonModule, isPlatformBrowser } from '@angular/common';
import { RouterLink, RouterLinkActive, RouterOutlet } from '@angular/router';

@Component({
  selector: 'app-admin-layout',
  standalone: true,
  imports: [CommonModule, RouterLink, RouterLinkActive, RouterOutlet],
  templateUrl: './admin-layout.component.html',
  styleUrl: './admin-layout.component.css'
})
export class AdminLayoutComponent implements OnInit {
  platformId = inject(PLATFORM_ID);
  username = signal<string>('Administrador');
  userRole = signal<string>('Panel de Control');

  ngOnInit() {
    if (isPlatformBrowser(this.platformId)) {
      const userStr = localStorage.getItem('user');
      if (userStr) {
        try {
          const user = JSON.parse(userStr);
          if (user.username) this.username.set(user.username);
          if (user.role) this.userRole.set(user.role);
        } catch (e) {
          console.error('Error al leer usuario', e);
        }
      }
    }
  }

  get initial() {
    return this.username().charAt(0).toUpperCase();
  }
}