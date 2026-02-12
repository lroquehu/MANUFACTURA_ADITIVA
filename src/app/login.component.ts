import { Component, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';

@Component({
  selector: 'app-login',
  standalone: true,
  imports: [CommonModule, RouterLink],
  template: `
    <div class="split-container">
      
      <div class="visual-side">
        <div class="glass-card">
          <div class="brand-large">VITRINA<span class="highlight">3D</span></div>
          <p class="brand-tagline">
            Gestión digital del patrimonio cultural.<br>
            Preservando la historia en tres dimensiones.
          </p>
          
          <div class="circle c1"></div>
          <div class="circle c2"></div>
        </div>
      </div>

      <div class="form-side">
        <div class="form-wrapper">
          
          <div class="header-mobile">VITRINA<span class="highlight">3D</span></div>

          <div class="text-group">
            <h2 class="title">Bienvenido de nuevo</h2>
            <p class="subtitle">Ingresa tus credenciales para acceder al panel.</p>
          </div>

          <form (submit)="onSubmit($event)">
            
            <div class="input-group">
              <label>Correo Electrónico</label>
              <div class="input-field left-icon"> <div class="icon-box start">
                  <svg width="20" height="20" fill="none" stroke="currentColor" stroke-width="1.5" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" d="M21.75 6.75v10.5a2.25 2.25 0 01-2.25 2.25h-15a2.25 2.25 0 01-2.25-2.25V6.75m19.5 0A2.25 2.25 0 0019.5 4.5h-15a2.25 2.25 0 00-2.25 2.25m19.5 0v.243a2.25 2.25 0 01-1.07 1.916l-7.5 4.615a2.25 2.25 0 01-2.36 0L3.32 8.91a2.25 2.25 0 01-1.07-1.916V6.75"></path></svg>
                </div>

                <input type="email" placeholder="ejemplo@vitrina.com" required>
              </div>
            </div>

            <div class="input-group">
              <label>Contraseña</label>
              <div class="input-field left-icon right-action"> <div class="icon-box start">
                  <svg width="20" height="20" fill="none" stroke="currentColor" stroke-width="1.5" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" d="M16.5 10.5V6.75a4.5 4.5 0 10-9 0v3.75m-.75 11.25h10.5a2.25 2.25 0 002.25-2.25v-6.75a2.25 2.25 0 00-2.25-2.25H6.75a2.25 2.25 0 00-2.25 2.25v6.75a2.25 2.25 0 002.25 2.25z" /></svg>
                </div>

                <input 
                  [type]="hidePassword() ? 'password' : 'text'" 
                  placeholder="••••••••" required>
                
                <button type="button" class="toggle-btn end" (click)="togglePassword()">
                  <svg *ngIf="hidePassword()" width="20" height="20" fill="none" stroke="currentColor" stroke-width="1.5" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" d="M2.036 12.322a1.012 1.012 0 010-.639C3.423 7.51 7.36 4.5 12 4.5c4.638 0 8.573 3.007 9.963 7.178.07.207.07.431 0 .639C20.577 16.49 16.64 19.5 12 19.5c-4.638 0-8.573-3.007-9.963-7.178z"></path><path stroke-linecap="round" stroke-linejoin="round" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z"></path></svg>
                  <svg *ngIf="!hidePassword()" width="20" height="20" fill="none" stroke="currentColor" stroke-width="1.5" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" d="M3.98 8.223A10.477 10.477 0 001.934 12C3.226 16.338 7.244 19.5 12 19.5c.993 0 1.953-.138 2.863-.395M6.228 6.228A10.45 10.45 0 0112 4.5c4.756 0 8.773 3.162 10.065 7.498a10.523 10.523 0 01-4.293 5.774M6.228 6.228L3 3m3.228 3.228l3.65 3.65m7.894 7.894L21 21m-3.228-3.228l-3.65-3.65m0 0a3 3 0 10-4.243-4.243m4.242 4.242L9.88 9.88"></path></svg>
                </button>
              </div>
            </div>

            <div class="actions">
              <label class="remember-me">
                <input type="checkbox"> 
                <span>Recordarme</span>
              </label>
              <a href="#" class="forgot-link">¿Olvidaste tu contraseña?</a>
            </div>

            <button type="submit" class="btn-login">
              Acceder
              <svg width="20" height="20" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" d="M13.5 4.5L21 12m0 0l-7.5 7.5M21 12H3"></path></svg>
            </button>

          </form>
          
          <div class="footer-copy">
            &copy; 2026 Universidad Nacional Jorge Basadre Grohmann
          </div>
        </div>
      </div>

    </div>
  `,
  styles: [`
    :host {
      display: block;
      height: calc(100vh - 80px);
      min-height: 550px;
      font-family: 'Inter', system-ui, sans-serif;
      --bg-main: var(--bg-main, #050511);
      --text-main: var(--text-main, #ffffff);
      --text-muted: var(--text-muted, #94a3b8);
      --primary: var(--primary, #818cf8);
    }

    .split-container {
      display: grid;
      grid-template-columns: 1fr 1fr;
      height: 100%;
      background-color: var(--bg-main);
      overflow: hidden;
    }

    /* --- IZQUIERDA --- */
    .visual-side {
      position: relative;
      background: linear-gradient(135deg, #0f172a 0%, #1e1b4b 100%);
      display: flex;
      align-items: center;
      justify-content: center;
      overflow: hidden;
    }

    .visual-side::before {
      content: '';
      position: absolute;
      top: 0; left: 0; right: 0; bottom: 0;
      background: radial-gradient(circle at 80% 20%, rgba(129, 140, 248, 0.2), transparent 50%),
                  radial-gradient(circle at 20% 80%, rgba(236, 72, 153, 0.2), transparent 50%);
      z-index: 1;
    }

    .glass-card {
      position: relative;
      z-index: 2;
      background: rgba(255, 255, 255, 0.05);
      backdrop-filter: blur(20px);
      -webkit-backdrop-filter: blur(20px);
      border: 1px solid rgba(255, 255, 255, 0.1);
      padding: 50px;
      border-radius: 30px;
      max-width: 450px;
      color: white;
      box-shadow: 0 25px 50px -12px rgba(0, 0, 0, 0.5);
      animation: float 6s ease-in-out infinite;
    }

    .brand-large {
      font-size: 2.8rem;
      font-weight: 900;
      letter-spacing: -1px;
      margin-bottom: 15px;
      background: linear-gradient(to right, #fff, #94a3b8);
      -webkit-background-clip: text;
      -webkit-text-fill-color: transparent;
      background-clip: text;
      color: transparent;
    }

    .brand-tagline {
      font-size: 1rem;
      line-height: 1.6;
      color: #cbd5e1;
      font-weight: 300;
    }

    .circle {
      position: absolute;
      border-radius: 50%;
      background: linear-gradient(135deg, var(--primary), #ec4899);
      filter: blur(40px);
      opacity: 0.4;
      z-index: -1;
    }
    .c1 { width: 180px; height: 180px; top: -40px; right: -40px; animation: pulse 8s infinite alternate; }
    .c2 { width: 120px; height: 120px; bottom: -20px; left: -20px; animation: pulse 6s infinite alternate-reverse; }

    /* --- DERECHA --- */
    .form-side {
      display: flex;
      align-items: center;
      justify-content: center;
      padding: 20px;
      background-color: var(--bg-main);
      transition: background-color 0.3s;
    }

    .form-wrapper {
      width: 100%;
      max-width: 380px;
      animation: fadeIn 0.8s ease-out;
    }

    .header-mobile { display: none; }
    .text-group { margin-bottom: 30px; }

    .title {
      font-size: 1.8rem;
      font-weight: 800;
      color: var(--text-main);
      margin: 0 0 8px 0;
      letter-spacing: -0.5px;
    }

    .subtitle {
      color: var(--text-muted);
      font-size: 0.95rem;
    }

    /* --- INPUTS MEJORADOS --- */
    .input-group { margin-bottom: 20px; }

    label {
      display: block;
      color: var(--text-main);
      font-size: 0.85rem;
      font-weight: 600;
      margin-bottom: 6px;
    }

    .input-field {
      position: relative;
      display: flex;
      align-items: center;
    }

    input {
      width: 100%;
      padding: 14px 16px;
      background: var(--bg-input, rgba(255,255,255,0.05));
      border: 2px solid var(--border-color, rgba(255,255,255,0.1));
      border-radius: 10px;
      color: var(--text-main);
      font-size: 0.95rem;
      transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
      outline: none;
    }

    /* Padding inteligente según iconos */
    .left-icon input { padding-left: 48px; } /* Espacio para icono izq */
    .right-action input { padding-right: 48px; } /* Espacio para icono der */

    input:focus {
      border-color: var(--primary);
      box-shadow: 0 0 0 4px rgba(129, 140, 248, 0.15);
      background: var(--bg-main);
    }

    /* Posicionamiento de Iconos */
    .icon-box, .toggle-btn {
      position: absolute;
      top: 50%;
      transform: translateY(-50%);
      color: var(--text-muted);
      display: flex;
      align-items: center;
      justify-content: center;
      height: 100%;
      width: 40px; /* Ancho fijo para centrar */
    }

    .start { left: 5px; pointer-events: none; } /* Icono Izquierda */
    .end { right: 5px; } /* Icono Derecha */

    .toggle-btn {
      background: none;
      border: none;
      cursor: pointer;
      border-radius: 50%;
      transition: color 0.2s;
    }
    .toggle-btn:hover { color: var(--primary); }

    /* --- ACCIONES --- */
    .actions {
      display: flex;
      justify-content: space-between;
      align-items: center;
      margin-bottom: 25px;
      font-size: 0.85rem;
    }

    .remember-me {
      display: flex;
      align-items: center;
      gap: 8px;
      color: var(--text-muted);
      font-weight: 400;
      cursor: pointer;
    }
    
    .remember-me input {
      width: auto; /* Reset para checkbox */
      margin: 0;
    }

    .forgot-link {
      color: var(--primary);
      text-decoration: none;
      font-weight: 600;
      transition: text-decoration 0.2s;
    }
    .forgot-link:hover { text-decoration: underline; }

    .btn-login {
      width: 100%;
      padding: 14px;
      background-color: var(--primary, #4f46e5); 
      color: #ffffff;
      border: none;
      border-radius: 10px;
      font-size: 1rem;
      font-weight: 700;
      cursor: pointer;
      display: flex;
      justify-content: center;
      align-items: center;
      gap: 10px;
      transition: all 0.3s;
      box-shadow: 0 4px 6px -1px rgba(0, 0, 0, 0.1), 0 2px 4px -1px rgba(0, 0, 0, 0.06);
      margin-top: 10px;
    }

    .btn-login:hover {
      opacity: 0.9;
      transform: translateY(-2px);
      box-shadow: 0 10px 15px -3px rgba(0, 0, 0, 0.1);
    }

    .footer-copy {
      margin-top: 30px;
      text-align: center;
      font-size: 0.75rem;
      color: var(--text-muted);
      opacity: 0.6;
    }

    @keyframes float {
      0%, 100% { transform: translateY(0); }
      50% { transform: translateY(-10px); }
    }
    @keyframes pulse {
      0% { transform: scale(1); opacity: 0.4; }
      100% { transform: scale(1.2); opacity: 0.6; }
    }
    @keyframes fadeIn {
      from { opacity: 0; transform: translateY(20px); }
      to { opacity: 1; transform: translateY(0); }
    }

    @media (max-width: 900px) {
      .split-container { grid-template-columns: 1fr; }
      .visual-side { display: none; }
      
      .header-mobile {
        display: block;
        font-size: 2rem;
        font-weight: 900;
        margin-bottom: 30px;
        text-align: center;
        color: var(--text-main);
      }
      .highlight { color: var(--primary); }
      .text-group { text-align: center; }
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
    console.log("Iniciando sesión...");
  }
}