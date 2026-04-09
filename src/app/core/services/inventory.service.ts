import { inject, Injectable } from '@angular/core';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Observable } from 'rxjs';
import { Producto } from '../models/producto';

@Injectable({
  providedIn: 'root',
})
export class InventoryService {
  private http = inject(HttpClient);
  private apiUrl = 'https://api.steinhq.com/v1/storages/69d5078caffba40a62799513/inventario';
  
  private headers = new HttpHeaders({
    'Authorization': 'Basic ' + btoa('admin:ship2026')
  });

  getInventory(): Observable<Producto[]> {
    return this.http.get<Producto[]>(this.apiUrl, { headers: this.headers });
  }

  agregarProducto(producto: Producto): Observable<any> {
    return this.http.post(this.apiUrl, [producto], { headers: this.headers });
  }

  actualizarProducto(idProducto: string, datosActualizados: Partial<Producto>): Observable<any> {
    const payload = {
      condition: { id_producto: idProducto },
      set: datosActualizados
    };
    return this.http.put(this.apiUrl, payload, { headers: this.headers });
  }

  eliminarProducto(idProducto: string): Observable<any> {
    const payload = {
      condition: { id_producto: idProducto }
    };
    
    return this.http.delete(this.apiUrl, { 
      headers: this.headers,
      body: payload // SteinHQ exige que la orden de ejecución viaje aquí
    });
  }
}