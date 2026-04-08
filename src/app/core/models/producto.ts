export interface Producto {
  id_producto: string;
  nombre: string;
  costo_prenda: string; // Viene como texto desde Stein
  costo_envio: string;  // Viene como texto
  precio_venta: string; // Viene como texto
  stock_actual: string; // Viene como texto
  // Propiedades calculadas que inyectaremos en el frontend:
  costo_total?: number;
  venta_total_proyectada?: number;
  roi_porcentaje?: number;

  imagen_url?: string;
  categoria?: string;
}