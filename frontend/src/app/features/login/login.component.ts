import { Component, signal, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink, Router } from '@angular/router';

@Component({
  selector: 'app-login',
  standalone: true,
  imports: [CommonModule, RouterLink],
  templateUrl: './login.component.html',
  styleUrl: './login.component.css'
})
export class LoginComponent {
  private router = inject(Router);
  hidePassword = signal(true);

  togglePassword() {
    this.hidePassword.update(v => !v);
  }

  onSubmit(event: Event) {
    event.preventDefault();
    console.log("Iniciando sesión...");
    
    // AQUÍ IRÍA LA LLAMADA AL BACKEND PARA VALIDAR CREDENCIALES
    // Por ahora, redirigimos directamente:
    this.router.navigate(['/admin/dashboard']);
  }
}