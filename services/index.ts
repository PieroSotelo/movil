import { get, patch, post, put } from './api';

export interface Product {
  id: string;
  categoryId: string | null;
  supplierId: string | null;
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

export interface Category {
  id: string;
  name: string;
  [key: string]: unknown;
}

export type ProductInput = Omit<Product, 'id' | 'state' | 'createdDate' | 'updateDate' | 'deletedDate' | 'restoredDate'>;
export type PersonInput = Omit<Person, 'id' | 'state' | 'createdDate' | 'updateDate' | 'deletedDate' | 'restoredDate'>;
export type SupplierInput = Omit<Supplier, 'id' | 'state' | 'createdDate' | 'updateDate' | 'deletedDate' | 'restoredDate'>;

const resourcePaths = {
  products: '/api/products',
  people: '/api/person',
  suppliers: '/api/suppliers',
} as const;

export function getProducts(): Promise<Product[]> {
  return get<Product[]>(resourcePaths.products);
}

export function getPeople(): Promise<Person[]> {
  return get<Person[]>(resourcePaths.people);
}

export function getSuppliers(): Promise<Supplier[]> {
  return get<Supplier[]>(resourcePaths.suppliers);
}

export function getCategories(): Promise<Category[]> {
  return get<Category[]>('/api/categories');
}

export function createProduct(data: ProductInput) {
  return post<Product>(resourcePaths.products, data);
}
export function updateProduct(id: string, data: ProductInput) {
  return put<Product>(`${resourcePaths.products}/${id}`, data);
}
export function deleteProduct(id: string) {
  return patch(`${resourcePaths.products}/${id}/delete`);
}
export function restoreProduct(id: string) {
  return patch(`${resourcePaths.products}/${id}/restore`);
}

export function createPerson(data: PersonInput) {
  return post<Person>(`${resourcePaths.people}/save`, data);
}
export function updatePerson(id: string, data: PersonInput) {
  return put<Person>(`${resourcePaths.people}/update/${id}`, data);
}
export function deletePerson(id: string) {
  return patch(`${resourcePaths.people}/delete/${id}`);
}
export function restorePerson(id: string) {
  return patch(`${resourcePaths.people}/restore/${id}`);
}

export function createSupplier(data: SupplierInput) {
  return post<Supplier>(resourcePaths.suppliers, data);
}
export function updateSupplier(id: string, data: SupplierInput) {
  return put<Supplier>(`${resourcePaths.suppliers}/${id}`, data);
}
export function deleteSupplier(id: string) {
  return patch(`${resourcePaths.suppliers}/${id}/delete`);
}
export function restoreSupplier(id: string) {
  return patch(`${resourcePaths.suppliers}/${id}/restore`);
}

export { AuthService } from './auth.service';
export { NativeDeviceService } from './native-device.service';
export { NotificationService } from './notification.service';
export { SupplierLocalService } from './supplier-local.service';
export * from './reportes';

