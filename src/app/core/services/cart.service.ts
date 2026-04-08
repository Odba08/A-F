import { Injectable, signal, computed } from '@angular/core';
import { Producto } from '../../core/models/producto'; // Ajusta la ruta a tu modelo

// Extendemos la interfaz Producto solo para el carrito
export interface CartItem extends Producto {
  cantidad_seleccionada: number;
}

@Injectable({
  providedIn: 'root'
})
export class CartService {
  // Memoria reactiva del carrito
  cartItems = signal<CartItem[]>([]);

  // Cálculos matemáticos en tiempo real (evitan iteraciones manuales)
  totalItems = computed(() => this.cartItems().reduce((acc, item) => acc + item.cantidad_seleccionada, 0));
  precioTotal = computed(() => this.cartItems().reduce((acc, item) => acc + (parseFloat(item.precio_venta.toString().replace(',', '.')) * item.cantidad_seleccionada), 0));

  agregarProducto(producto: Producto) {
    const currentItems = this.cartItems();
    const itemIndex = currentItems.findIndex(item => item.id_producto === producto.id_producto);
    const stockDisponible = parseInt(producto.stock_actual?.toString() || '0', 10);

    if (stockDisponible <= 0) return; // Si no hay stock, la función muere aquí.

    if (itemIndex !== -1) {
      // Si ya existe, incrementamos si el stock lo permite
      if (currentItems[itemIndex].cantidad_seleccionada < stockDisponible) {
        currentItems[itemIndex].cantidad_seleccionada++;
        this.cartItems.set([...currentItems]);
      }
    } else {
      // Si es nuevo, lo agregamos con cantidad 1
      this.cartItems.set([...currentItems, { ...producto, cantidad_seleccionada: 1 }]);
    }
  }

  // ... (mantenemos lo anterior)

  decrementarProducto(id: string) {
    const currentItems = this.cartItems();
    const itemIndex = currentItems.findIndex(item => item.id_producto === id);

    if (itemIndex !== -1) {
      if (currentItems[itemIndex].cantidad_seleccionada > 1) {
        currentItems[itemIndex].cantidad_seleccionada--;
        this.cartItems.set([...currentItems]);
      } else {
        // Si la cantidad es 1 y quitan otro, eliminamos el producto del array
        this.eliminarDelCarrito(id);
      }
    }
  }

  eliminarDelCarrito(id: string) {
    this.cartItems.set(this.cartItems().filter(item => item.id_producto !== id));
  }

  vaciarCarrito() {
    this.cartItems.set([]);
  }

  // El puente hacia la conversión (WhatsApp)
  enviarAWhatsApp() {
    // IMPORTANTE: Modifica esto por el número de las dueñas
    // Formato internacional sin el signo '+'. Ejemplo Venezuela: 584141234567
    const telefono = "584127687819"; 
    
    let mensaje = "Hola, me interesan los siguientes productos de su catálogo:%0A%0A";
    
    this.cartItems().forEach(item => {
      mensaje += `▪️ ${item.cantidad_seleccionada}x ${item.nombre} ($${item.precio_venta} c/u)%0A`;
    });
    
    mensaje += `%0A*Total estimado: $${this.precioTotal()}*`;

    // Redirección absoluta a la API de WhatsApp
    window.open(`https://wa.me/${telefono}?text=${mensaje}`, '_blank');
  }
}