import { PASSWORD_MAX_LENGTH, PASSWORD_MIN_LENGTH } from '@/constants/config';

export type FormValues = Record<string, string>;
export type FormErrors = Record<string, string>;

const namePattern = /^[\p{L}]+(?:[ '-][\p{L}]+)*$/u;
const textPattern = /^[\p{L}\p{N}\s.,;:()/%-]+$/u;
const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const ALLOWED_ROLES = new Set(['CLI', 'ADM']);
const ALLOWED_DOCUMENT_TYPES = new Set(['DNI', 'CE']);
const ALLOWED_MEDIA_UNITS = new Set(['KG', 'L', 'SACO']);

const required = (values: FormValues, key: string, label: string, errors: FormErrors) => {
  if (!values[key]?.trim()) errors[key] = `${label} es obligatorio.`;
};

export function validateProduct(values: FormValues): FormErrors {
  const errors: FormErrors = {};
  required(values, 'categoryId', 'La categoría', errors);
  required(values, 'supplierId', 'El proveedor', errors);
  required(values, 'name', 'El nombre', errors);
  required(values, 'mediaUnit', 'La unidad de medida', errors);
  if (values.mediaUnit && !ALLOWED_MEDIA_UNITS.has(values.mediaUnit.trim())) {
    errors.mediaUnit = 'Seleccione una unidad de medida válida (KG, L o SACO).';
  }
  if (values.name && !namePattern.test(values.name.trim())) errors.name = 'No se permiten caracteres especiales.';
  if (values.name && values.name.trim().length > 120) errors.name = 'El nombre no puede superar los 120 caracteres.';
  if (values.description && !textPattern.test(values.description.trim())) errors.description = 'La descripción contiene caracteres no permitidos.';
  if (values.description && values.description.trim().length > 500) errors.description = 'La descripción no puede superar los 500 caracteres.';
  if (!values.unitPrice || !/^\d+(?:\.\d{1,2})?$/.test(values.unitPrice) || Number(values.unitPrice) <= 0 || Number(values.unitPrice) > 999999.99) {
    errors.unitPrice = 'El precio debe ser un número positivo mayor a 0 y menor a 1,000,000.';
  }
  if (!/^\d+$/.test(values.quantity) || Number(values.quantity) < 0 || Number(values.quantity) > 999999) {
    errors.quantity = 'Ingrese un stock válido (0 a 999,999).';
  }
  if (!values.expirationDate) errors.expirationDate = 'La fecha de vencimiento es obligatoria.';
  else {
    const date = new Date(`${values.expirationDate}T00:00:00`);
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    if (Number.isNaN(date.getTime()) || date <= today) errors.expirationDate = 'La fecha debe ser posterior al día de hoy.';
  }
  return errors;
}

export function validatePerson(values: FormValues, editing: boolean): FormErrors {
  const errors: FormErrors = {};
  required(values, 'ubigeoCode', 'El ubigeo', errors);
  required(values, 'name', 'El nombre', errors);
  required(values, 'lastName', 'El apellido', errors);
  required(values, 'documentNumber', 'El número de documento', errors);
  if (!values.role || !ALLOWED_ROLES.has(values.role.trim())) {
    errors.role = 'Seleccione un rol válido (CLI o ADM).';
  }
  if (!values.documentType || !ALLOWED_DOCUMENT_TYPES.has(values.documentType.trim())) {
    errors.documentType = 'Seleccione un tipo de documento válido (DNI o CE).';
  }
  if (values.ubigeoCode && !/^\d{6}$/.test(values.ubigeoCode.trim())) errors.ubigeoCode = 'El ubigeo debe tener 6 dígitos.';
  if (values.name && !namePattern.test(values.name.trim())) errors.name = 'El nombre solo debe contener letras.';
  if (values.name && values.name.trim().length > 80) errors.name = 'El nombre no puede superar los 80 caracteres.';
  if (values.lastName && !namePattern.test(values.lastName.trim())) errors.lastName = 'El apellido solo debe contener letras.';
  if (values.lastName && values.lastName.trim().length > 80) errors.lastName = 'El apellido no puede superar los 80 caracteres.';
  if (values.documentType === 'DNI' && !/^\d{8}$/.test(values.documentNumber.trim())) errors.documentNumber = 'El DNI debe tener 8 dígitos.';
  if (values.documentType === 'CE' && !/^[A-Za-z0-9]{6,12}$/.test(values.documentNumber.trim())) errors.documentNumber = 'El documento CE no es válido.';
  if (values.phone && !/^\d{9}$/.test(values.phone.trim())) errors.phone = 'El teléfono debe tener 9 dígitos.';
  if (values.email && !emailPattern.test(values.email.trim())) errors.email = 'Ingrese un correo válido.';
  if (values.email && values.email.trim().length > 120) errors.email = 'El correo no puede superar los 120 caracteres.';
  if (values.street && values.street.trim().length > 200) errors.street = 'La dirección no puede superar los 200 caracteres.';
  if (!editing && !values.password) errors.password = 'La contraseña es obligatoria.';
  if (values.password) {
    if (/\s/.test(values.password)) errors.password = 'La contraseña no debe contener espacios.';
    else if (values.password.length < PASSWORD_MIN_LENGTH) errors.password = `La contraseña debe tener mínimo ${PASSWORD_MIN_LENGTH} caracteres.`;
    else if (values.password.length > PASSWORD_MAX_LENGTH) errors.password = `La contraseña no puede superar los ${PASSWORD_MAX_LENGTH} caracteres.`;
  }
  return errors;
}

const supplierNamePattern = /^[\p{L}\s-]+$/u;

export function validateSupplier(values: FormValues): FormErrors {
  const errors: FormErrors = {};
  required(values, 'commercialName', 'El nombre comercial', errors);
  required(values, 'ruc', 'El RUC', errors);
  required(values, 'phone', 'El teléfono', errors);
  required(values, 'email', 'El correo', errors);
  required(values, 'ubigeoCode', 'El ubigeo', errors);
  required(values, 'address', 'La dirección', errors);

  if (values.commercialName && !supplierNamePattern.test(values.commercialName.trim())) {
    errors.commercialName = 'Solo se permiten letras, espacios y guiones (sin puntos, ej: EIRL o SAC).';
  }
  if (values.ruc && !/^\d{11}$/.test(values.ruc)) {
    errors.ruc = 'El RUC debe tener exactamente 11 dígitos.';
  }
  if (values.phone && !/^\d{9}$/.test(values.phone)) {
    errors.phone = 'El teléfono debe tener exactamente 9 dígitos.';
  }
  if (values.email && !emailPattern.test(values.email)) {
    errors.email = 'Ingrese un correo válido.';
  }
  if (values.ubigeoCode && !/^\d{6}$/.test(values.ubigeoCode)) {
    errors.ubigeoCode = 'El ubigeo debe tener exactamente 6 dígitos.';
  }
  if (values.address && values.address.trim().length > 200) {
    errors.address = 'La dirección no puede superar los 200 caracteres.';
  }
  return errors;
}
