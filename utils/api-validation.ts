import type { Category, Person, Product, Supplier } from '@/types';

export type ResponseDecoder<T> = (value: unknown) => T;

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

function record(value: unknown, resource: string): Record<string, unknown> {
  if (!isRecord(value)) {
    throw new TypeError(`Se esperaba un objeto para ${resource}.`);
  }
  return value;
}

function requiredString(value: unknown, field: string): string {
  if (typeof value !== 'string') {
    throw new TypeError(`El campo ${field} debe ser texto.`);
  }
  return value;
}

function nullableString(value: unknown, field: string): string | null {
  if (value === undefined || value === null) return null;
  return requiredString(value, field);
}

function nullableNumber(value: unknown, field: string): number | null {
  if (value === undefined || value === null) return null;
  if (typeof value !== 'number' || !Number.isFinite(value)) {
    throw new TypeError(`El campo ${field} debe ser numérico.`);
  }
  return value;
}

function array<T>(value: unknown, resource: string, decodeItem: ResponseDecoder<T>): T[] {
  if (!Array.isArray(value)) {
    throw new TypeError(`Se esperaba una lista para ${resource}.`);
  }
  return value.map(decodeItem);
}

export const decodeProducts: ResponseDecoder<Product[]> = (value) =>
  array(value, 'productos', (item) => {
    const data = record(item, 'producto');
    return {
      id: requiredString(data.id, 'product.id'),
      categoryId: nullableString(data.categoryId, 'product.categoryId'),
      supplierId: nullableString(data.supplierId, 'product.supplierId'),
      name: requiredString(data.name, 'product.name'),
      description: nullableString(data.description, 'product.description'),
      mediaUnit: nullableString(data.mediaUnit, 'product.mediaUnit'),
      unitPrice: nullableNumber(data.unitPrice, 'product.unitPrice'),
      quantity: nullableNumber(data.quantity, 'product.quantity'),
      expirationDate: nullableString(data.expirationDate, 'product.expirationDate'),
      state: nullableString(data.state, 'product.state'),
      createdDate: nullableString(data.createdDate, 'product.createdDate'),
      updateDate: nullableString(data.updateDate, 'product.updateDate'),
      deletedDate: nullableString(data.deletedDate, 'product.deletedDate'),
      restoredDate: nullableString(data.restoredDate, 'product.restoredDate'),
    };
  });

export const decodePeople: ResponseDecoder<Person[]> = (value) =>
  array(value, 'personas', (item) => {
    const data = record(item, 'persona');
    return {
      id: requiredString(data.id, 'person.id'),
      ubigeoCode: nullableString(data.ubigeoCode, 'person.ubigeoCode'),
      name: requiredString(data.name, 'person.name'),
      lastName: nullableString(data.lastName, 'person.lastName'),
      documentType: nullableString(data.documentType, 'person.documentType'),
      documentNumber: nullableString(data.documentNumber, 'person.documentNumber'),
      phone: nullableString(data.phone, 'person.phone'),
      email: nullableString(data.email, 'person.email'),
      role: nullableString(data.role, 'person.role'),
      street: nullableString(data.street, 'person.street'),
      password: nullableString(data.password, 'person.password'),
      state: nullableString(data.state, 'person.state'),
      createdDate: nullableString(data.createdDate, 'person.createdDate'),
      updateDate: nullableString(data.updateDate, 'person.updateDate'),
      deletedDate: nullableString(data.deletedDate, 'person.deletedDate'),
      restoredDate: nullableString(data.restoredDate, 'person.restoredDate'),
    };
  });

export const decodeSuppliers: ResponseDecoder<Supplier[]> = (value) =>
  array(value, 'proveedores', (item) => {
    const data = record(item, 'proveedor');
    return {
      id: requiredString(data.id, 'supplier.id'),
      commercialName: requiredString(data.commercialName, 'supplier.commercialName'),
      phone: requiredString(data.phone, 'supplier.phone'),
      email: requiredString(data.email, 'supplier.email'),
      ubigeoCode: requiredString(data.ubigeoCode, 'supplier.ubigeoCode'),
      ruc: requiredString(data.ruc, 'supplier.ruc'),
      address: requiredString(data.address, 'supplier.address'),
      state: nullableString(data.state, 'supplier.state'),
      createdDate: nullableString(data.createdDate, 'supplier.createdDate'),
      updateDate: nullableString(data.updateDate, 'supplier.updateDate'),
      deletedDate: nullableString(data.deletedDate, 'supplier.deletedDate'),
      restoredDate: nullableString(data.restoredDate, 'supplier.restoredDate'),
    };
  });

export const decodeCategories: ResponseDecoder<Category[]> = (value) =>
  array(value, 'categorías', (item) => {
    const data = record(item, 'categoría');
    return {
      ...data,
      id: requiredString(data.id, 'category.id'),
      name: requiredString(data.name, 'category.name'),
    };
  });

export const decodeProduct: ResponseDecoder<Product> = (value) => {
  const [product] = decodeProducts([value]);
  return product;
};

export const decodePerson: ResponseDecoder<Person> = (value) => {
  const [person] = decodePeople([value]);
  return person;
};

export const decodeSupplier: ResponseDecoder<Supplier> = (value) => {
  const [supplier] = decodeSuppliers([value]);
  return supplier;
};

export const decodeVoid: ResponseDecoder<void> = () => undefined;
