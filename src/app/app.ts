import { Component, OnInit, signal } from '@angular/core';
import { ProductService } from './product-service';
import { Product } from './model';

@Component({
  selector: 'app-root',
  templateUrl: './app.html',
  standalone: false,
  styleUrl: './app.css',
})
export class App implements OnInit {
  products = signal<Product[]>([]);
  Filteredproducts = signal<Product[]>([]);
  searchTerm = '';
  constructor(private productService: ProductService) {}

  ngOnInit(): void {
    this.productService.getProducts().subscribe((response) => {
      //this.products.set(response.data);

      this.products.set(
        response.data.map((p) => ({
          id: p.id,
          title: p.title,
          price: p.price,
          description: p.description,
          category: p.category,
          brand: p.brand,
          stock: p.stock,
          image: p.image,
        })),
      );

      this.Filteredproducts.set(this.products());
      console.log(response.data);
    });
  }

  updateimage() {
    this.products.update((products) =>
      products.map((product) => ({
        ...product,
        image:
          'https://static.vecteezy.com/system/resources/thumbnails/024/841/285/small/wireless-headphone-isolated-on-transparent-background-high-quality-bluetooth-headphone-for-advertising-and-product-catalogs-generative-ai-png.png',
      })),
    );
  }

  send() {
    console.log(this.products());
  }

  addProduct() {
    const newProduct: Product = {
      id: 100,
      title: 'kerolos',
      price: 999.99,
      description: 'kerolos Latest smartphone with advanced features',
      category: 'electronics',
      brand: 'TechCo',
      stock: 50,
      image: 'https://fakeapi.net/images/smartphone.jpg',
    };

    this.products.update((list) => [...list, newProduct]);
  }

  removeProduct(id: number) {
    this.products.update((list) => list.filter((product) => product.id !== id));
  }

  search() {
    if (this.searchTerm === '') {
      this.Filteredproducts.set(this.products());
    } else {
      this.Filteredproducts.set(this.products().filter((p) => p.id.toString() === this.searchTerm));
    }
  }
  GetById(id: number) {
    const product = structuredClone(this.products().find((p) => p.id === id));
    console.log(product);
    if (product) {
      product.id = 2222222;
    }
    console.log(product);
    alert(product?.id + ' ' + product?.title);
  }
}
