import { API_BASE_URL, API_TIMEOUT_MS } from '../constants/config';

export class ApiError extends Error {
  constructor(message: string, public readonly status?: number) {
    super(message);
    this.name = 'ApiError';
  }
}

async function request<T>(path: string, options?: RequestInit): Promise<T> {
  let response: Response;
  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), API_TIMEOUT_MS);

  // Combinar señales de cancelación si el invocador proporcionó una
  const signal = options?.signal
    ? (options.signal as any).aborted
      ? options.signal
      : controller.signal
    : controller.signal;

  try {
    response = await fetch(`${API_BASE_URL}${path}`, {
      headers: { 'Content-Type': 'application/json', ...(options?.headers ?? {}) },
      signal,
      ...options,
    });
  } catch (err: unknown) {
    if (signal.aborted || (err as any)?.name === 'AbortError') {
      throw new ApiError(
        `La solicitud a ${path} excedió el tiempo límite de espera (${API_TIMEOUT_MS / 1000}s).`,
        408
      );
    }
    throw new ApiError(
      `No se pudo conectar con el backend en ${API_BASE_URL}. Verifica que Spring Boot esté ejecutándose.`,
    );
  } finally {
    clearTimeout(timeoutId);
  }

  const contentType = response.headers.get('content-type')?.toLowerCase() ?? '';
  const body = await response.text();

  if (!contentType.includes('application/json')) {
    if (body.trimStart().startsWith('<!doctype') || body.trimStart().startsWith('<')) {
      throw new ApiError(
        'El servidor respondió HTML. Verifica que el backend esté en el puerto 8081 o 8082.',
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
      if (parsed && typeof parsed === 'object') {
        if (parsed.message) {
          errorDetail = `: ${parsed.message}`;
        } else if (parsed.error) {
          errorDetail = `: ${parsed.error}`;
        }
      }
    } catch {
      if (body.trim() && !body.trimStart().startsWith('<')) {
        errorDetail = `. ${body.trim().slice(0, 240)}`;
      }
    }
    throw new ApiError(`La API respondió con HTTP ${response.status}${errorDetail}`, response.status);
  }

  try {
    if (!body.trim()) {
      return undefined as unknown as T;
    }
    const parsedData = JSON.parse(body);
    return parsedData as T;
  } catch {
    throw new ApiError('La API devolvió un JSON inválido.');
  }
}

export function get<T>(path: string, options?: RequestInit): Promise<T> {
  return request<T>(path, options);
}

export function post<T, B = unknown>(path: string, data: B, options?: RequestInit): Promise<T> {
  return request<T>(path, { method: 'POST', body: JSON.stringify(data), ...options });
}

export function put<T, B = unknown>(path: string, data: B, options?: RequestInit): Promise<T> {
  return request<T>(path, { method: 'PUT', body: JSON.stringify(data), ...options });
}

export function patch<T, B = unknown>(path: string, data?: B, options?: RequestInit): Promise<T> {
  return request<T>(path, {
    method: 'PATCH',
    ...(data === undefined ? {} : { body: JSON.stringify(data) }),
    ...options,
  });
}
