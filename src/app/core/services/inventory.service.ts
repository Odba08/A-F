import { inject, Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { Producto } from '../models/producto';

@Injectable({
  providedIn: 'root',
})
export class InventoryService {

  private http = inject(HttpClient)

  private apiUrl = 'https://api.steinhq.com/v1/storages/69d5078caffba40a62799513/inventario';
  
  getInventory(): Observable<Producto[]> {
    return this.http.get<Producto[]>(this.apiUrl);
  }

}
