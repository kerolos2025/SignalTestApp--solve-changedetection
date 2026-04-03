import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { ProductResponse } from './model';
import { Observable } from 'rxjs';

@Injectable({
  providedIn: 'root',
})
export class ProductService {
  constructor(private http: HttpClient) {}
  getProducts(): Observable<ProductResponse> {
    return this.http.get<ProductResponse>('https://fakeapi.net/products?page=1&limit=10');
  }
}
