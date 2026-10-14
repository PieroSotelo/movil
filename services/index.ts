import { get } from './api';

export interface Product {
  id: string;
  categoryId: number | null;
  supplierId: number | null;
  name: string;
  description: string | null;
  mediaUnit: string | null;
  unitPrice: number | null;
  quantity: number | null;
  expirationDate: string | null;
  state: string | null;
  createdDate: string | null;
  updateDate: string | null;
  deletedDate: string | null;
  restoredDate: string | null;
}

export interface Person {
  id: string;
  ubigeoCode: string | null;
  name: string;
  lastName: string | null;
  documentType: string | null;
  documentNumber: string | null;
  phone: string | null;
  email: string | null;
  role: string | null;
  street: string | null;
  password: string | null;
  state: string | null;
  createdDate: string | null;
  updateDate: string | null;
  deletedDate: string | null;
  restoredDate: string | null;
}

export interface Supplier {
  id: string;
  commercialName: string;
  phone: string;
  email: string;
  ubigeoCode: string;
  ruc: string;
  address: string;
  state: string | null;
  createdDate: string | null;
  updateDate: string | null;
  deletedDate: string | null;
  restoredDate: string | null;
}

export function getProducts(): Promise<Product[]> {
  return get<Product[]>('/api/products');
}

export function getPeople(): Promise<Person[]> {
  return get<Person[]>('/api/person');
}

export function getSuppliers(): Promise<Supplier[]> {
  return get<Supplier[]>('/api/suppliers');
}
