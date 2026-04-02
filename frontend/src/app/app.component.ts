import { Component, inject, OnInit, PLATFORM_ID } from '@angular/core';
import { RouterOutlet, Router, NavigationEnd } from '@angular/router';
import { NavbarComponent } from './shared/components/navbar.component';
import { FooterComponent } from './shared/components/footer.component';
import { filter } from 'rxjs/operators';
import { CommonModule, isPlatformBrowser } from '@angular/common'; // Importante para el *ngIf
import { IotService } from './core/services/iot.service';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [RouterOutlet, NavbarComponent, FooterComponent, CommonModule], // Agrega CommonModule
  templateUrl: './app.component.html',
  styleUrl: './app.component.css'
})
export class AppComponent implements OnInit {
  private router = inject(Router);
  private iotService = inject(IotService);
  private platformId = inject(PLATFORM_ID);
  isAdminRoute = false;

  constructor() {
    // Escuchar cambios de ruta para saber si estamos en /admin
    this.router.events.pipe(
      filter(event => event instanceof NavigationEnd)
    ).subscribe((event: any) => {
      const urlPath = event.urlAfterRedirects ? event.urlAfterRedirects.split('?')[0] : event.url.split('?')[0];
      this.isAdminRoute = urlPath.startsWith('/admin') && urlPath !== '/admin';
    });
  }

  ngOnInit() {
    // Conectar al servicio IoT solo en el navegador
    if (isPlatformBrowser(this.platformId)) {
      this.iotService.connect();
    }
  }
}