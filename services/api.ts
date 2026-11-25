import { API_BASE_URL, API_TIMEOUT_MS } from '../constants/config';
import type { ResponseDecoder } from '@/utils/api-validation';

export class ApiError extends Error {
  constructor(message: string, public readonly status?: number) {
    super(message);
    this.name = 'ApiError';
  }
}

function decodeErrorDetail(body: string): string {
  try {
    const parsed: unknown = JSON.parse(body);
    if (typeof parsed !== 'object' || parsed === null || Array.isArray(parsed)) return '';
    const detail = parsed as Record<string, unknown>;
    if (typeof detail.message === 'string') return `: ${detail.message}`;
    if (typeof detail.error === 'string') return `: ${detail.error}`;
  } catch {
    if (body.trim() && !body.trimStart().startsWith('<')) {
      return `. ${body.trim().slice(0, 240)}`;
    }
  }
  return '';
}

async function request<T>(
  path: string,
  decode: ResponseDecoder<T>,
  options?: RequestInit,
): Promise<T> {
  const { signal: callerSignal, headers, ...requestOptions } = options ?? {};
  const controller = new AbortController();
  let timedOut = false;
  const timeoutId = setTimeout(() => {
    timedOut = true;
    controller.abort();
  }, API_TIMEOUT_MS);
  const abortRequest = () => controller.abort();

  if (callerSignal?.aborted) {
    controller.abort();
  } else {
    callerSignal?.addEventListener('abort', abortRequest, { once: true });
  }

  let response: Response;
  try {
    response = await fetch(`${API_BASE_URL}${path}`, {
      ...requestOptions,
      headers: { 'Content-Type': 'application/json', ...(headers ?? {}) },
      signal: controller.signal,
    });
  } catch (error: unknown) {
    if (timedOut) {
      throw new ApiError(
        `La solicitud a ${path} excedió el tiempo límite de espera (${API_TIMEOUT_MS / 1000}s).`,
        408,
      );
    }
    if (callerSignal?.aborted) throw error;
    if (error instanceof Error && error.name === 'AbortError') {
      throw new ApiError(
        `La solicitud a ${path} excedió el tiempo límite de espera (${API_TIMEOUT_MS / 1000}s).`,
        408,
      );
    }
    const backendLocation = API_BASE_URL || 'el mismo origen del sitio web';
    throw new ApiError(
      `No se pudo conectar con el backend en ${backendLocation}. Verifica que esté ejecutándose y que EXPO_PUBLIC_API_URL apunte al origen correcto.`,
    );
  } finally {
    clearTimeout(timeoutId);
    callerSignal?.removeEventListener('abort', abortRequest);
  }

  const body = await response.text();

  if (!response.ok) {
    throw new ApiError(
      `La API respondió con HTTP ${response.status}${decodeErrorDetail(body)}`,
      response.status,
    );
  }

  if (!body.trim()) {
    try {
      return decode(undefined);
    } catch (error: unknown) {
      throw new ApiError(
        error instanceof Error ? `La API devolvió una respuesta vacía inválida: ${error.message}` : 'La API devolvió una respuesta vacía inválida.',
        response.status,
      );
    }
  }

  const contentType = response.headers.get('content-type')?.toLowerCase() ?? '';
  if (!contentType.includes('application/json')) {
    if (body.trimStart().startsWith('<!doctype') || body.trimStart().startsWith('<')) {
      throw new ApiError(
        'El servidor respondió HTML. Verifica que el backend esté ejecutándose y que EXPO_PUBLIC_API_URL apunte al origen correcto.',
        response.status,
      );
    }
    throw new ApiError('La API no devolvió una respuesta JSON válida.', response.status);
  }

  let parsedData: unknown;
  try {
    parsedData = JSON.parse(body);
  } catch {
    throw new ApiError('La API devolvió un JSON inválido.', response.status);
  }

  try {
    return decode(parsedData);
  } catch (error: unknown) {
    throw new ApiError(
      error instanceof Error
        ? `La respuesta de la API no cumple el contrato esperado: ${error.message}`
        : 'La respuesta de la API no cumple el contrato esperado.',
      response.status,
    );
  }
}

export function get<T>(
  path: string,
  decode: ResponseDecoder<T>,
  options?: RequestInit,
): Promise<T> {
  return request(path, decode, options);
}

export function post<T, B = unknown>(
  path: string,
  data: B,
  decode: ResponseDecoder<T>,
  options?: RequestInit,
): Promise<T> {
  return request(path, decode, { method: 'POST', body: JSON.stringify(data), ...options });
}

export function put<T, B = unknown>(
  path: string,
  data: B,
  decode: ResponseDecoder<T>,
  options?: RequestInit,
): Promise<T> {
  return request(path, decode, { method: 'PUT', body: JSON.stringify(data), ...options });
}

export function patch<T, B = unknown>(
  path: string,
  data: B | undefined,
  decode: ResponseDecoder<T>,
  options?: RequestInit,
): Promise<T> {
  return request(path, decode, {
    method: 'PATCH',
    ...(data === undefined ? {} : { body: JSON.stringify(data) }),
    ...options,
  });
}
