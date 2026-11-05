import { API_BASE_URL } from '../constants/config';

export class ApiError extends Error {
  constructor(message: string, public readonly status?: number) {
    super(message);
    this.name = 'ApiError';
  }
}

async function request<T>(path: string, options?: RequestInit): Promise<T> {
  let response: Response;

  try {
    response = await fetch(`${API_BASE_URL}${path}`, {
      headers: { 'Content-Type': 'application/json', ...(options?.headers ?? {}) },
      ...options,
    });
  } catch {
    throw new ApiError(
      `No se pudo conectar con el backend en ${API_BASE_URL}. Verifica que Spring Boot esté ejecutándose.`,
    );
  }

  const contentType = response.headers.get('content-type')?.toLowerCase() ?? '';
  const body = await response.text();

  if (!contentType.includes('application/json')) {
    if (body.trimStart().startsWith('<!doctype') || body.trimStart().startsWith('<')) {
      throw new ApiError(
        'El servidor respondió HTML. Verifica que el backend esté en el puerto 8081.',
        response.status,
      );
    }
    if (response.ok) {
      throw new ApiError('La API no devolvió una respuesta JSON válida.', response.status);
    }
  }

  if (!response.ok) {
    let errorDetail = '';
    try {
      const parsed = JSON.parse(body);
      if (parsed.message) {
        errorDetail = `: ${parsed.message}`;
      } else if (parsed.error) {
        errorDetail = `: ${parsed.error}`;
      }
    } catch {
      if (body.trim() && !body.trimStart().startsWith('<')) {
        errorDetail = `. ${body.trim().slice(0, 240)}`;
      }
    }
    throw new ApiError(`La API respondió con HTTP ${response.status}${errorDetail}`, response.status);
  }

  try {
    return body.trim() ? JSON.parse(body) as T : undefined as T;
  } catch {
    throw new ApiError('La API devolvió un JSON inválido.');
  }
}

export function get<T>(path: string): Promise<T> {
  return request<T>(path);
}

export function post<T>(path: string, data: unknown): Promise<T> {
  return request<T>(path, { method: 'POST', body: JSON.stringify(data) });
}

export function put<T>(path: string, data: unknown): Promise<T> {
  return request<T>(path, { method: 'PUT', body: JSON.stringify(data) });
}

export function patch<T>(path: string, data?: unknown): Promise<T> {
  return request<T>(path, { method: 'PATCH', ...(data === undefined ? {} : { body: JSON.stringify(data) }) });
}
