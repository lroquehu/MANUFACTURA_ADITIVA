import { Component, signal } from '@angular/core';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-login',
  standalone: true,
  imports: [CommonModule],
  template: `
    <div class="login-container">
      <div class="login-card">
        <h2>Acceso Admin</h2>
        <p>Ingresa tus credenciales para gestionar el contenido.</p>
        <form (submit)="$event.preventDefault()">
          <div class="form-group">
            <label>Usuario</label>
            <input type="text" placeholder="admin@ejemplo.com">
          </div>
          <div class="form-group">
            <label>Contraseña</label>
            <div class="password-wrapper">
              <input [type]="hidePassword() ? 'password' : 'text'" placeholder="••••••••">
              <button type="button" class="toggle-btn" (click)="togglePassword()" aria-label="Mostrar contraseña">
                {{ hidePassword() ? '👁️' : '🙈' }}
              </button>
            </div>
          </div>
          <button class="btn-login">Entrar al Panel</button>
        </form>
      </div>
    </div>
  `,
  styles: [`
    .login-container {
      display: flex;
      justify-content: center;
      align-items: center;
      padding: 60px 20px;
    }
    .login-card {
      background: white;
      padding: 40px;
      border-radius: 20px;
      box-shadow: 0 10px 25px rgba(0,0,0,0.1);
      width: 100%;
      max-width: 400px;
      border: 1px solid #e2e8f0;
    }
    h2 { color: #1e293b; margin-bottom: 10px; }
    p { color: #64748b; margin-bottom: 30px; font-size: 0.9rem; }
    .form-group { margin-bottom: 20px; display: flex; flex-direction: column; gap: 8px; }
    label { font-weight: 600; color: #1e293b; font-size: 0.85rem; }
    input { 
      padding: 12px; border-radius: 8px; border: 1px solid #e2e8f0; outline: none;
      width: 100%; box-sizing: border-box;
      transition: border-color 0.2s;
    }
    input:focus { border-color: #0f766e; }
    .password-wrapper {
      position: relative;
      display: flex;
      align-items: center;
    }
    .password-wrapper input {
      padding-right: 45px;
    }
    .toggle-btn {
      position: absolute;
      right: 8px;
      background: none;
      border: none;
      cursor: pointer;
      font-size: 1.2rem;
      padding: 4px;
      display: flex;
      align-items: center;
      justify-content: center;
      color: #64748b;
      border-radius: 6px;
    }
    .toggle-btn:hover { background: #f1f5f9; }
    .btn-login {
      width: 100%; background: #1e293b; color: white; padding: 12px;
      border-radius: 8px; border: none; font-weight: 600; cursor: pointer;
      transition: background 0.2s;
    }
    .btn-login:hover { background: #0f766e; }
  `]
})
export class LoginComponent {
  hidePassword = signal(true);

  togglePassword() {
    this.hidePassword.update(v => !v);
  }
}