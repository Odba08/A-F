import { Component, inject, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { HttpClient } from '@angular/common/http'; // <--- INYECTADO PARA IMGBB
import { InventoryService } from '../../core/services/inventory.service';
import { AuthService } from '../../core/services/auth.service';
import { Producto } from '../../core/models/producto';

@Component({
  selector: 'app-admin',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './admin.component.html',
  styleUrls: ['./admin.component.scss']
})
export class Admin implements OnInit {
  private inventoryService = inject(InventoryService);
  private authService = inject(AuthService);
  private router = inject(Router);
  private http = inject(HttpClient); // <--- MOTOR HTTP INYECTADO
  
  inventario: Producto[] = [];
  
  // Estados de Interfaz
  cargando = true;
  procesandoReq = false;
  mostrarModal = false;
  modoEdicion = false;
  subiendoImagen = false; // <--- ESTADO PARA EL BOTÓN DE IMAGEN
  
  // Filtros
  textoBusqueda = '';
  categoriaSeleccionada = 'Todas';

  // Objeto temporal para el formulario
  formularioActual: Partial<Producto> = {};

  ngOnInit() {
    this.cargarDatos();
  }

  cargarDatos() {
    this.cargando = true;
    this.inventoryService.getInventory().subscribe({
      next: (data: Producto[]) => {
        const parsearNumero = (valor: string | undefined): number => {
          if (!valor) return 0;
          return parseFloat(valor.toString().replace(',', '.')) || 0;
        };

        this.inventario = data.map(item => {
          const costoTotal = parsearNumero(item.costo_prenda) + parsearNumero(item.costo_envio);
          const precioVenta = parsearNumero(item.precio_venta);
          const gananciaNeta = precioVenta - costoTotal;
          const roi = costoTotal > 0 ? (gananciaNeta / costoTotal) * 100 : 0;

          return {
            ...item,
            costo_total: costoTotal,
            venta_total_proyectada: precioVenta * (parseInt(item.stock_actual?.toString() || '0') || 0),
            roi_porcentaje: parseFloat(roi.toFixed(2))
          };
        });
        this.cargando = false;
      },
      error: (err) => { console.error(err); this.cargando = false; }
    });
  }

  // --- LÓGICA DE FILTRADO ---
  get categoriasUnicas(): string[] {
    const limpias = this.inventario.map(p => {
      if (!p.categoria) return 'Otros';
      let cat = p.categoria.trim().toLowerCase();
      return cat.charAt(0).toUpperCase() + cat.slice(1);
    });
    return ['Todas', ...Array.from(new Set(limpias))].sort();
  }

  get inventarioFiltrado(): Producto[] {
    return this.inventario.filter(p => {
      const coincideTexto = p.nombre.toLowerCase().includes(this.textoBusqueda.toLowerCase());
      const catLimpia = p.categoria ? p.categoria.trim().toLowerCase() : 'otros';
      const catFormateada = catLimpia.charAt(0).toUpperCase() + catLimpia.slice(1);
      const coincideCat = this.categoriaSeleccionada === 'Todas' || catFormateada === this.categoriaSeleccionada;
      return coincideTexto && coincideCat;
    });
  }

  // --- LÓGICA CRUD ---
  abrirModalCrear() {
    this.modoEdicion = false;
    this.formularioActual = { id_producto: 'PROD-' + Date.now().toString().slice(-6), stock_actual: '0' };
    this.mostrarModal = true;
  }

  abrirModalEditar(producto: Producto) {
    this.modoEdicion = true;
    this.formularioActual = { 
      ...producto,
      costo_prenda: producto.costo_prenda ? producto.costo_prenda.toString().replace(',', '.') : '0',
      costo_envio: producto.costo_envio ? producto.costo_envio.toString().replace(',', '.') : '0',
      precio_venta: producto.precio_venta ? producto.precio_venta.toString().replace(',', '.') : '0'
    };
    this.mostrarModal = true;
  }

  cerrarModal() {
    this.mostrarModal = false;
    this.formularioActual = {};
  }

  guardarCambios() {
    this.procesandoReq = true;
    const payload = this.formularioActual as Producto;

    if (this.modoEdicion) {
      this.inventoryService.actualizarProducto(payload.id_producto, payload).subscribe({
        next: () => { this.cargarDatos(); this.cerrarModal(); this.procesandoReq = false; },
        error: () => { alert('Error al actualizar'); this.procesandoReq = false; }
      });
    } else {
      this.inventoryService.agregarProducto(payload).subscribe({
        next: () => { this.cargarDatos(); this.cerrarModal(); this.procesandoReq = false; },
        error: () => { alert('Error al crear'); this.procesandoReq = false; }
      });
    }
  }

  eliminar(id: string) {
    if (confirm('¿Seguro que deseas eliminar este producto de la base de datos?')) {
      this.procesandoReq = true;
      this.inventoryService.eliminarProducto(id).subscribe({
        next: () => { this.cargarDatos(); this.procesandoReq = false; },
        error: () => { alert('Error al eliminar'); this.procesandoReq = false; }
      });
    }
  }

  cerrarSesion() {
    this.authService.logout();
    this.router.navigate(['/catalogo']);
  }

  // --- NUEVO MOTOR DE CARGA DE IMÁGENES (BYPASS CORS) ---
  async subirImagen(event: any) {
    const file = event.target.files[0];
    if (!file) return;

    this.subiendoImagen = true;
    const formData = new FormData();
    formData.append('image', file);

    const imgbbApiKey = '7865786bb3144b5fa7a60eb2ec929fd7'; 

    try {
      // Usamos el motor nativo del navegador (fetch) en lugar de Angular para evitar el bloqueo CORS
      const response = await fetch(`https://api.imgbb.com/1/upload?key=${imgbbApiKey}`, {
        method: 'POST',
        body: formData
      });
      
      const data = await response.json();
      
      if (data.success) {
        this.formularioActual.imagen_url = data.data.url;
      } else {
        alert('Error devuelto por ImgBB: ' + data.error.message);
      }
    } catch (error) {
      console.error('Error de red CORS:', error);
      alert('Error de conexión al subir la imagen. Intenta de nuevo.');
    } finally {
      this.subiendoImagen = false;
    }
  }
}