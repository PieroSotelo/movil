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

export type ProductInput = Omit<
  Product,
  'id' | 'state' | 'createdDate' | 'updateDate' | 'deletedDate' | 'restoredDate'
>;
export type PersonInput = Omit<
  Person,
  'id' | 'state' | 'createdDate' | 'updateDate' | 'deletedDate' | 'restoredDate'
> & {
  password?: string | null;
};
export type SupplierInput = Omit<
  Supplier,
  'id' | 'state' | 'createdDate' | 'updateDate' | 'deletedDate' | 'restoredDate'
>;
