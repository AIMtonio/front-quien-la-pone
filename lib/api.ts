import type {
  ApiError,
  ApiErrorCode,
  GenerateRequest,
  GenerateResponse,
  HealthResponse,
  ReplaceRequest,
  ReplaceResponse,
} from '@/types/api';
import { loadPin } from './storage';

if (!process.env.NEXT_PUBLIC_API_URL) {
  throw new Error('Falta la variable de entorno NEXT_PUBLIC_API_URL');
}

const BASE_URL = process.env.NEXT_PUBLIC_API_URL.replace(/\/+$/, '');
const DEMO_ENABLED = process.env.NEXT_PUBLIC_DEMO === 'true';

export class ApiClientError extends Error {
  code: ApiErrorCode;
  status: number;
  details: Record<string, unknown>;

  constructor(code: ApiErrorCode, message: string, status: number, details: Record<string, unknown> = {}) {
    super(message);
    this.name = 'ApiClientError';
    this.code = code;
    this.status = status;
    this.details = details;
  }
}

function buildHeaders(extra?: HeadersInit): Record<string, string> {
  const headers: Record<string, string> = {};
  if (extra) {
    new Headers(extra).forEach((value, key) => {
      headers[key] = value;
    });
  }
  if (DEMO_ENABLED) headers['x-demo'] = '1';
  const pin = loadPin();
  if (pin) headers['x-game-pin'] = pin;
  return headers;
}

async function request<T>(path: string, init: RequestInit = {}): Promise<T> {
  let response: Response;
  try {
    response = await fetch(`${BASE_URL}${path}`, {
      ...init,
      headers: buildHeaders(init.headers),
    });
  } catch {
    throw new ApiClientError('INTERNAL', 'No se pudo conectar con el servidor', 0);
  }

  if (!response.ok) {
    let body: ApiError | null = null;
    try {
      body = (await response.json()) as ApiError;
    } catch {
      body = null;
    }
    if (body?.error) {
      throw new ApiClientError(body.error.code, body.error.message, response.status, body.error.details);
    }
    throw new ApiClientError('INTERNAL', `Error inesperado del servidor (${response.status})`, response.status);
  }

  return (await response.json()) as T;
}

export function getHealth(): Promise<HealthResponse> {
  return request<HealthResponse>('/health', { method: 'GET' });
}

export function generateFolder(body: GenerateRequest): Promise<GenerateResponse> {
  return request<GenerateResponse>('/generate', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
  });
}

export function replaceSong(body: ReplaceRequest): Promise<ReplaceResponse> {
  return request<ReplaceResponse>('/replace', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
  });
}

export function getQrUrl(spotifyUrl: string, size = 512): string {
  const params = new URLSearchParams({ url: spotifyUrl, size: String(size) });
  return `${BASE_URL}/qr?${params.toString()}`;
}

export function getErrorMessage(error: unknown): string {
  if (error instanceof ApiClientError) {
    switch (error.code) {
      case 'UNAUTHORIZED':
        return 'PIN incorrecto o faltante. Ingresa el PIN de la partida.';
      case 'SPOTIFY_QUOTA':
        return 'Se acabó la cuota de Spotify, intenta en un rato.';
      case 'SPOTIFY_ERROR':
        return 'Hubo un problema con Spotify, intenta de nuevo.';
      case 'OPENAI_ERROR':
        return 'No se pudo generar canciones, intenta de nuevo.';
      case 'VALIDATION_ERROR':
        return error.message || 'Hubo un error con la información enviada.';
      default:
        return 'Ocurrió un error inesperado. Intenta de nuevo.';
    }
  }
  if (error instanceof Error) return error.message;
  return 'Ocurrió un error inesperado.';
}

export function isUnauthorized(error: unknown): boolean {
  return error instanceof ApiClientError && error.code === 'UNAUTHORIZED';
}
