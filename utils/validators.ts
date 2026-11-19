export function isRequired(value: string): boolean {
  return value.trim().length > 0;
}

export function isEmail(value: string): boolean {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value.trim());
}

/**
 * Valida si un correo electrónico corresponde a una cuenta de administrador.
 * Reconoce correos corporativos/administrativos (ej: admin@losqueens.pe, administrador@...)
 * o con prefijos/identificadores de administración.
 */
export function isAdminEmail(value: string): boolean {
  if (!isEmail(value)) return false;
  const normalized = value.trim().toLowerCase();
  const [username] = normalized.split('@');
  return (
    username === 'admin' ||
    username === 'administrador' ||
    username.startsWith('admin.') ||
    username.startsWith('admin_') ||
    username.startsWith('admin-') ||
    normalized.includes('admin')
  );
}
