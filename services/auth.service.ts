import { getStoredValue, removeStoredValue, setStoredValue } from '@/utils/storage';
import { isAdminEmail } from '@/utils/validators';
import { get } from './api';
import type { AuthUser } from '@/types';

const AUTH_STORAGE_KEY = 'auth_user';

export const AuthService = {
  /**
   * Obtiene el usuario autenticado actualmente almacenado en sesión local.
   */
  async getCurrentUser(): Promise<AuthUser | null> {
    return getStoredValue<AuthUser>(AUTH_STORAGE_KEY);
  },

  /**
   * Inicia sesión validando que el correo pertenezca exclusivamente a un administrador (rol ADM).
   * Comprueba contra el padrón de personas del backend o los identificadores oficiales de administración.
   */
  async signIn(email: string): Promise<AuthUser> {
    const trimmedEmail = email.trim().toLowerCase();

    // 1. Intentar validar contra el padrón de personas del backend si hay conexión
    try {
      const people = await get<{
        email?: string | null;
        role?: string | null;
        name?: string;
        lastName?: string | null;
      }[]>('/api/person');

      if (Array.isArray(people) && people.length > 0) {
        const found = people.find(
          (p) => (p.email || '').trim().toLowerCase() === trimmedEmail
        );
        if (found) {
          const role = (found.role || '').trim().toUpperCase();
          if (role.startsWith('ADM')) {
            const user: AuthUser = {
              id: trimmedEmail,
              email: trimmedEmail,
              name: `${found.name || ''} ${found.lastName || ''}`.trim() || 'Administrador',
              role: 'ADM',
            };
            await setStoredValue(AUTH_STORAGE_KEY, user);
            return user;
          } else {
            throw new Error('Acceso denegado: este correo no tiene permisos de administrador (rol ADM).');
          }
        }
      }
    } catch (err: unknown) {
      if (err instanceof Error && err.message.includes('Acceso denegado')) {
        throw err;
      }
      // Si la API no está disponible o no se encuentra el registro, verificar por formato admin
    }

    // 2. Validación por patrón de correo de administrador
    if (isAdminEmail(trimmedEmail)) {
      const user: AuthUser = {
        id: trimmedEmail,
        email: trimmedEmail,
        name: 'Administrador',
        role: 'ADM',
      };
      await setStoredValue(AUTH_STORAGE_KEY, user);
      return user;
    }

    throw new Error('Solo se aceptan correos de administrador (ej: admin@losqueens.pe).');
  },

  /**
   * Cierra la sesión activa removiendo el usuario del almacenamiento local.
   */
  async signOut(): Promise<void> {
    await removeStoredValue(AUTH_STORAGE_KEY);
  },
};

export default AuthService;
