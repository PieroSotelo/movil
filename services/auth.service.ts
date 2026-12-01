import { getSecureValue, removeSecureValue, setSecureValue } from '@/utils/secure-storage';
import { isAdminEmail } from '@/utils/validators';
import { ApiError, get } from './api';
import type { AuthUser } from '@/types';
import { decodePeople } from '@/utils/api-validation';

const AUTH_STORAGE_KEY = 'auth_user';

export const AuthService = {
  /**
   * Obtiene el usuario autenticado actualmente almacenado en almacenamiento seguro.
   */
  async getCurrentUser(): Promise<AuthUser | null> {
    return getSecureValue<AuthUser>(AUTH_STORAGE_KEY);
  },

  /**
   * Inicia sesión validando que el correo pertenezca exclusivamente a un administrador (rol ADM).
   * Comprueba contra el padrón de personas del backend o los identificadores oficiales de administración.
   */
  async signIn(email: string): Promise<AuthUser> {
    const trimmedEmail = email.trim().toLowerCase();

    // 1. Intentar validar contra el padrón de personas del backend si hay conexión
    try {
      const people = await get('/api/people', decodePeople);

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
            await setSecureValue(AUTH_STORAGE_KEY, user);
            return user;
          } else {
            throw new Error('Acceso denegado: este correo no tiene permisos de administrador (rol ADM).');
          }
        }
      }
    } catch (err: unknown) {
      if (!(err instanceof ApiError) || err.status !== undefined) throw err;
      // Si la API no está disponible, verificar por formato admin.
    }

    // 2. Validación por patrón de correo de administrador
    if (isAdminEmail(trimmedEmail)) {
      const user: AuthUser = {
        id: trimmedEmail,
        email: trimmedEmail,
        name: 'Administrador',
        role: 'ADM',
      };
      await setSecureValue(AUTH_STORAGE_KEY, user);
      return user;
    }

    throw new Error('Solo se aceptan correos con permisos de administrador (rol ADM).');
  },

  /**
   * Cierra la sesión activa removiendo el usuario del almacenamiento seguro.
   */
  async signOut(): Promise<void> {
    await removeSecureValue(AUTH_STORAGE_KEY);
  },
};

export default AuthService;
