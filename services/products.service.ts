import { get, patch, post, put } from './api';
import type { Category, Product, ProductInput } from '@/types';
import {
  decodeCategories,
  decodeProduct,
  decodeProducts,
  decodeVoid,
} from '@/utils/api-validation';

const PRODUCTS_PATH = '/api/products';

export function getProducts(): Promise<Product[]> {
  return get(PRODUCTS_PATH, decodeProducts);
}

export function getCategories(): Promise<Category[]> {
  return get('/api/categories', decodeCategories);
}

export function createProduct(data: ProductInput): Promise<Product> {
  return post(PRODUCTS_PATH, data, decodeProduct);
}

export function updateProduct(id: string, data: ProductInput): Promise<Product> {
  return put(`${PRODUCTS_PATH}/${id}`, data, decodeProduct);
}

export function deleteProduct(id: string): Promise<void> {
  return patch(`${PRODUCTS_PATH}/${id}/delete`, undefined, decodeVoid);
}

export function restoreProduct(id: string): Promise<void> {
  return patch(`${PRODUCTS_PATH}/${id}/restore`, undefined, decodeVoid);
}
