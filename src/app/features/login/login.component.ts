import { Component, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';

@Component({
  selector: 'app-login',
  standalone: true,
  imports: [CommonModule, RouterLink],
  templateUrl: './login.component.html',
  styleUrl: './login.component.css'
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