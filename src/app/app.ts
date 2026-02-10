import { Component } from '@angular/core';
import { RouterOutlet } from '@angular/router';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [RouterOutlet], 
  template: `
    <main>
      <router-outlet />
    </main>
  `,
  styles: [`
    /* Eliminamos los estilos de la navbar antigua */
    :host {
      display: block;
      width: 100%;
      height: 100%;
    }
    
    main {
      width: 100%;
      min-height: 100vh;
    }
  `]
})
export class App {}