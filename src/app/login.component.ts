import { Component, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';

@Component({
  selector: 'app-login',
  standalone: true,
  imports: [CommonModule, RouterLink],
  template: `
    <div class="login-container">
      
      <a routerLink="/" class="back-home">
        ← Volver al inicio
      </a>

      <div class="login-card">
        <div class="brand">VITRINA<span class="highlight">3D</span></div>
        <h2 class="title">Acceso Administrativo</h2>
        <p class="subtitle">Ingresa tus credenciales para gestionar el contenido.</p>

        <form (submit)="onSubmit($event)">
          
          <div class="input-group">
            <label>Usuario / Correo</label>
            <div class="input-wrapper">
              <span class="icon">✉️</span>
              <input type="text" placeholder="admin@vitrina.com">
            </div>
          </div>

          <div class="input-group">
            <label>Contraseña</label>
            <div class="input-wrapper">
              <span class="icon">🔒</span>
              <input 
                [type]="hidePassword() ? 'password' : 'text'" 
                placeholder="••••••••">
              <button type="button" class="toggle-btn" (click)="togglePassword()">
                {{ hidePassword() ? '👁️' : '🚫' }}
              </button>
            </div>
          </div>

          <button type="submit" class="btn-login">
            ENTRAR AL PANEL
            <span class="arrow">→</span>
          </button>

        </form>

        <div class="footer-note">
          <a href="#" class="forgot-link">¿Olvidaste tu contraseña?</a>
        </div>
      </div>
    </div>
  `,
  styles: [`
    :host {
      display: block;
      min-height: 100vh;
      background-color: #050511; /* Fondo oscuro global */
      font-family: 'Inter', sans-serif;
      color: white;
    }

    .login-container {
      display: flex;
      flex-direction: column;
      justify-content: center;
      align-items: center;
      min-height: 100vh;
      padding: 20px;
      /* Fondo sutil degradado */
      background: radial-gradient(circle at 50% -20%, #1e1b4b 0%, #050511 60%);
      position: relative;
    }

    .back-home {
      position: absolute;
      top: 30px;
      left: 30px;
      color: #94a3b8;
      text-decoration: none;
      font-size: 0.9rem;
      transition: color 0.3s;
    }
    .back-home:hover { color: white; }

    .login-card {
      width: 100%;
      max-width: 400px;
      padding: 40px;
      /* Efecto Cristal Oscuro */
      background: rgba(255, 255, 255, 0.03);
      border: 1px solid rgba(255, 255, 255, 0.1);
      border-radius: 24px;
      backdrop-filter: blur(10px);
      box-shadow: 0 25px 50px -12px rgba(0, 0, 0, 0.5);
      animation: slideUp 0.6s ease-out;
    }

    /* Tipografía */
    .brand {
      text-align: center;
      font-size: 1.5rem;
      font-weight: 800;
      letter-spacing: 2px;
      margin-bottom: 25px;
      color: white;
    }
    .highlight { color: #818cf8; } /* Lila */

    .title {
      font-size: 1.5rem;
      font-weight: 700;
      text-align: center;
      margin-bottom: 10px;
      color: white;
    }

    .subtitle {
      text-align: center;
      color: #94a3b8;
      font-size: 0.9rem;
      margin-bottom: 30px;
      line-height: 1.4;
    }

    /* Inputs */
    .input-group { margin-bottom: 20px; }

    label {
      display: block;
      color: #cbd5e1;
      font-size: 0.85rem;
      font-weight: 600;
      margin-bottom: 8px;
      margin-left: 4px;
    }

    .input-wrapper {
      position: relative;
      display: flex;
      align-items: center;
    }

    .icon {
      position: absolute;
      left: 15px;
      font-size: 1.1rem;
      opacity: 0.5;
      filter: grayscale(1);
    }

    input {
      width: 100%;
      background: rgba(0, 0, 0, 0.3); /* Fondo input oscuro */
      border: 1px solid rgba(255, 255, 255, 0.1);
      padding: 14px 14px 14px 45px; /* Espacio para icono */
      border-radius: 12px;
      color: white;
      font-size: 1rem;
      transition: all 0.3s ease;
      outline: none;
    }

    input:focus {
      border-color: #818cf8;
      background: rgba(0, 0, 0, 0.5);
      box-shadow: 0 0 0 4px rgba(129, 140, 248, 0.1);
    }

    /* Toggle Password */
    .toggle-btn {
      position: absolute;
      right: 15px;
      background: none;
      border: none;
      cursor: pointer;
      color: #94a3b8;
      font-size: 1rem;
      padding: 0;
    }
    .toggle-btn:hover { color: white; }

    /* Botón Principal */
    .btn-login {
      width: 100%;
      padding: 16px;
      background: #818cf8;
      color: white;
      border: none;
      border-radius: 12px;
      font-size: 0.95rem;
      font-weight: 700;
      letter-spacing: 1px;
      cursor: pointer;
      display: flex;
      justify-content: center;
      align-items: center;
      gap: 10px;
      transition: all 0.3s;
      margin-top: 10px;
    }

    .btn-login:hover {
      background: #6366f1;
      transform: translateY(-2px);
      box-shadow: 0 10px 20px rgba(99, 102, 241, 0.3);
    }

    .arrow { transition: transform 0.3s; }
    .btn-login:hover .arrow { transform: translateX(5px); }

    /* Footer */
    .footer-note {
      margin-top: 25px;
      text-align: center;
      font-size: 0.85rem;
    }

    .forgot-link {
      color: #64748b;
      text-decoration: none;
      transition: color 0.3s;
    }
    .forgot-link:hover { color: #818cf8; }

    @keyframes slideUp {
      from { opacity: 0; transform: translateY(30px); }
      to { opacity: 1; transform: translateY(0); }
    }
  `]
})
export class LoginComponent {
  hidePassword = signal(true);

  togglePassword() {
    this.hidePassword.update(v => !v);
  }

  onSubmit(event: Event) {
    event.preventDefault();
    console.log("Intento de login...");
    // Aquí iría tu lógica de conexión con el backend
  }
}