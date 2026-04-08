import { Component, inject, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { InventoryService } from '../../core/services/inventory.service';
import { Producto } from '../../core/models/producto';
import { RouterModule } from '@angular/router';
import { CartService } from '../../core/services/cart.service';

@Component({
  selector: 'app-catalogo',
  standalone: true,
  imports: [CommonModule, RouterModule],
  templateUrl: './catalogo.component.html',
  styleUrl: './catalogo.component.scss',
})
export class Catalogo implements OnInit {
  private invService = inject(InventoryService);
  cartService = inject(CartService);
  productos: Producto[] = [];

  textoBusqueda: string = '';
  categoriaSeleccionada: string = 'Todas';
  
  onImageError(event: any) {
    event.target.src = 'public/images.png';
  }

  ngOnInit() {
    this.invService.getInventory().subscribe(data => this.productos = data);
  }
get categoriasUnicas(): string[] {
    const categoriasLimpias = this.productos.map(p => {
      if (!p.categoria) return 'Otros';
      
      // 1. Quitamos espacios al inicio y final
      let cat = p.categoria.trim(); 
      // 2. Pasamos todo a minúsculas
      cat = cat.toLowerCase();
      // 3. Capitalizamos solo la primera letra
      return cat.charAt(0).toUpperCase() + cat.slice(1);
    });

    // Usamos Set para eliminar duplicados ahora que están estandarizadas
    const unicas = Array.from(new Set(categoriasLimpias));
    
    // Filtramos 'Otros' para ponerlo siempre al final (es más estético)
    const sinOtros = unicas.filter(c => c !== 'Otros').sort();
    const resultadoFinal = unicas.includes('Otros') ? [...sinOtros, 'Otros'] : sinOtros;

    return ['Todas', ...resultadoFinal];
  }
  // Motor de filtrado en tiempo real
  get productosFiltrados(): Producto[] {
    return this.productos.filter(p => {
      const coincideTexto = p.nombre.toLowerCase().includes(this.textoBusqueda.toLowerCase());
      const categoriaActual = p.categoria || 'Otros';
      const coincideCategoria = this.categoriaSeleccionada === 'Todas' || categoriaActual === this.categoriaSeleccionada;
      
      return coincideTexto && coincideCategoria;
    }) 
  }

  actualizarBusqueda(event: Event) {
    this.textoBusqueda = (event.target as HTMLInputElement).value;
  }

  actualizarCategoria(cat: string) {
    this.categoriaSeleccionada = cat;
  }

  agregarAlCarrito(producto: Producto) {
    this.cartService.agregarProducto(producto);
  }

  finalizarCompra() {
    this.cartService.enviarAWhatsApp();
  }
  getCantidadEnCarrito(id: string): number {
    const item = this.cartService.cartItems().find(i => i.id_producto === id);
    return item ? item.cantidad_seleccionada : 0;
  }
  getStockNumber(stockStr: string | undefined): number {
    if(!stockStr) return 0;
    return parseInt(stockStr, 10);
  }
}