import { Component, inject, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { InventoryService } from '../../core/services/inventory.service';
import { Producto } from '../../core/models/producto';

@Component({
  selector: 'app-catalogo',
  standalone: true,
  imports: [CommonModule],
  template: `
    <div style="min-height: 100vh; background-color: #fdf2f8; font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif;">
      <header style="background-color: #e0f2fe; padding: 2rem; text-align: center; box-shadow: 0 2px 10px rgba(0,0,0,0.05);">
        <h1 style="color: #475569; margin: 0; font-size: 1.8rem; letter-spacing: 1px;">Nuestra Colección</h1>
        <p style="color: #64748b; margin-top: 0.5rem;">Prendas exclusivas seleccionadas para ti</p>
      </header>

      <div style="display: grid; grid-template-columns: repeat(auto-fill, minmax(280px, 1fr)); gap: 20px; padding: 20px;">
        <div *ngFor="let p of productos" 
             style="background: white; border-radius: 15px; overflow: hidden; box-shadow: 0 4px 6px rgba(0,0,0,0.05); transition: transform 0.2s;">
          
          <div style="height: 300px; background-color: #f1f5f9; display: flex; align-items: center; justify-content: center;">
            <img [src]="p.imagen_url || 'https://via.placeholder.com/300x400?text=Sin+Imagen'" 
                 style="width: 100%; height: 100%; object-fit: cover;"
                 [alt]="p.nombre">
          </div>

          <div style="padding: 1.5rem; text-align: center;">
            <h3 style="color: #334155; margin: 0; font-size: 1.2rem;">{{ p.nombre }}</h3>
            <p style="color: #94a3b8; font-size: 0.9rem; margin: 10px 0;">Stock disponible: {{ p.stock_actual }}</p>
            <div style="background-color: #fdf2f8; display: inline-block; padding: 8px 20px; border-radius: 20px; border: 1px solid #fbcfe8;">
              <span style="color: #db2777; font-weight: bold; font-size: 1.2rem;">\${{ p.precio_venta }}</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  `
})
export class Catalogo implements OnInit {
  private invService = inject(InventoryService);
  productos: Producto[] = [];

  ngOnInit() {
    this.invService.getInventory().subscribe(data => this.productos = data);
  }
}