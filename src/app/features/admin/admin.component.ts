import { Component, inject, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router } from '@angular/router';
import { InventoryService } from '../../core/services/inventory.service';
import { AuthService } from '../../core/services/auth.service';
import { Producto } from '../../core/models/producto';

@Component({
  selector: 'app-admin',
  standalone: true,
  imports: [CommonModule],
  template: `
    <div style="min-height: 100vh; background-color: #f1f5f9; padding: 2rem; font-family: sans-serif;">
      <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 2rem;">
        <h2 style="color: #334155; margin: 0;">Panel de Administración y ROI</h2>
        <button (click)="cerrarSesion()" style="background-color: #ef4444; color: white; border: none; padding: 8px 16px; border-radius: 6px; cursor: pointer;">Cerrar Sesión</button>
      </div>
      
      <div *ngIf="cargando" style="color: #64748b;">Sincronizando con base de datos...</div>

      <div style="background: white; border-radius: 10px; box-shadow: 0 4px 6px rgba(0,0,0,0.05); overflow-x: auto;" *ngIf="!cargando">
        <table style="width: 100%; border-collapse: collapse; min-width: 700px;">
          <thead>
            <tr style="background: #e2e8f0; text-align: left; color: #475569;">
              <th style="padding: 15px;">Producto</th>
              <th style="padding: 15px;">Stock</th>
              <th style="padding: 15px;">Costo Unit.</th>
              <th style="padding: 15px;">Costo Envio</th>
              <th style="padding: 15px;">Costo Total</th>
              <th style="padding: 15px;">Precio Venta</th>
              <th style="padding: 15px;">Venta Proyectada</th>
              <th style="padding: 15px;">ROI</th>
            </tr>
          </thead>
          <tbody>
            <tr *ngFor="let item of inventario" style="border-bottom: 1px solid #f1f5f9;">
              <td style="padding: 15px; color: #334155; font-weight: 500;">{{ item.nombre }}</td>
              <td style="padding: 15px; color: #64748b;">{{ item.stock_actual }}</td>
              <td style="padding: 15px; color: #64748b;">\${{ item.costo_prenda }}</td>
              <td style="padding: 15px; color: #64748b;">\${{ item.costo_envio }}</td>
              <td style="padding: 15px; color: #0369a1; font-weight: bold;">\${{ item.costo_total }}</td>
              <td style="padding: 15px; color: #059669;">\${{ item.precio_venta }}</td>
              <td style="padding: 15px; color: #059669;">\${{ item.venta_total_proyectada }}</td>
              <td style="padding: 15px; font-weight: bold;" [style.color]="item.roi_porcentaje! >= 50 ? '#059669' : '#ea580c'">
                {{ item.roi_porcentaje }}%
              </td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>
  `
})
export class Admin implements OnInit {
  private inventoryService = inject(InventoryService);
  private authService = inject(AuthService);
  private router = inject(Router);
  
  inventario: Producto[] = [];
  cargando = true;

  ngOnInit() {
    const parsearNumero = (value: string | undefined): number => {
     if (!value) return 0;

     const limpValue = value.toString().replace(',','.');
     return parseFloat(limpValue) || 0;
    };

    this.inventoryService.getInventory().subscribe({
      next: (data: Producto[]) => {
        this.inventario = data.map(item => {
          const costoPrenda = parsearNumero(item.costo_prenda) || 0;
          const costoEnvio = parsearNumero(item.costo_envio) || 0;
          const precioVenta = parsearNumero(item.precio_venta) || 0;
          const stock = parseInt(item.stock_actual) || 0;

          const costoTotal = costoPrenda + costoEnvio;
          const gananciaNeta = precioVenta - costoTotal;
          const roi = costoTotal > 0 ? (gananciaNeta / costoTotal) * 100 : 0;

          return {
            ...item,
            costo_total: costoTotal,
            venta_total_proyectada: precioVenta * stock,
            roi_porcentaje: parseFloat(roi.toFixed(2))
          };
        });
        this.cargando = false;
      },
      error: (err) => {
        console.error('Error:', err);
        this.cargando = false;
      }
    });



  }

  cerrarSesion() {
    this.authService.logout();
    this.router.navigate(['/catalogo']);
  }
}