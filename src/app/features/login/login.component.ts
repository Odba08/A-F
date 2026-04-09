import { Component, inject } from '@angular/core';
import { Router } from '@angular/router';
import { AuthService } from '../../core/services/auth.service';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-login',
  standalone: true,
  imports: [CommonModule],
  template: `
    <div style="min-height: 100vh; display: flex; align-items: center; justify-content: center; background-color: #fdf2f8; font-family: sans-serif;">
      <div style="background: white; padding: 3rem; border-radius: 15px; box-shadow: 0 10px 25px rgba(0,0,0,0.05); text-align: center; width: 100%; max-width: 350px;">
        <h2 style="color: #475569; margin-bottom: 0.5rem;">Acceso Restringido</h2>
        <p style="color: #94a3b8; margin-bottom: 2rem; font-size: 0.9rem;">Ingrese su contraseña de administración</p>
        
        <input 
          #pinInput 
          type="password" 
          placeholder="****" 
          (keyup.enter)="intentarAcceso(pinInput.value)"
          style="width: 100%; padding: 12px; margin-bottom: 1rem; border: 2px solid #e2e8f0; border-radius: 8px; text-align: center; font-size: 1.2rem; letter-spacing: 5px; box-sizing: border-box;"
        >
        
        <p *ngIf="error" style="color: #ef4444; font-size: 0.85rem; margin-top: -10px; margin-bottom: 15px;">Contraseña incorrecta. Intente de nuevo.</p>

        <button 
          (click)="intentarAcceso(pinInput.value)"
          style="width: 100%; background-color: #38bdf8; color: white; border: none; padding: 12px; border-radius: 8px; font-weight: bold; cursor: pointer; transition: background 0.3s;">
          Ingresar al Panel
        </button>
        
        <button 
          (click)="volverAlCatalogo()"
          style="width: 100%; background-color: transparent; color: #94a3b8; border: none; margin-top: 1rem; cursor: pointer; text-decoration: underline;">
          Volver al catálogo
        </button>
      </div>
    </div>
  `
})
export class Login {
  private authService = inject(AuthService);
  private router = inject(Router);
  error = false;

  intentarAcceso(pin: string) {
    if (this.authService.login(pin)) {
      this.error = false;
      this.router.navigate(['/admin']);
    } else {
      this.error = true;
    }
  }

  volverAlCatalogo() {
    this.router.navigate(['/catalogo']);
  }
}