export interface ProductResponse {
  data: Product[];
  pagination: Pagination;
}

export interface Product {
  id: number;
  title: string;
  price: number;
  description: string;
  category: string;
  brand: string;
  stock: number;
  image: string;
}

export interface Pagination {
  page: number;
  limit: number;
  total: number;
}
