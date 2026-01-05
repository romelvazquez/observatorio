/**
 * Tipos compartidos para la capa de API unificada
 */

// Respuesta exitosa de la API
export interface ApiSuccessResponse<T> {
  success: true;
  data: T;
  message?: string;
}

// Respuesta de error de la API
export interface ApiErrorResponse {
  success: false;
  error: string;
  code?: number;
}

// Tipo unificado de respuesta de API
export type ApiResponse<T> = ApiSuccessResponse<T> | ApiErrorResponse;

// Interfaz para errores de API procesados
export interface ProcessedApiError {
  message: string;
  code?: number;
  originalError?: unknown;
}

// Opciones de configuración para requests
export interface RequestConfig {
  params?: Record<string, unknown>;
  headers?: Record<string, string>;
  timeout?: number;
}

// Opciones de retry
export interface RetryConfig {
  maxRetries: number;
  retryDelay: number;
  retryOnStatusCodes: number[];
}

// Configuración por defecto de retry
export const DEFAULT_RETRY_CONFIG: RetryConfig = {
  maxRetries: 3,
  retryDelay: 1000,
  retryOnStatusCodes: [408, 429, 500, 502, 503, 504],
};

// Tipos de métodos HTTP soportados
export type HttpMethod = 'GET' | 'POST' | 'PUT' | 'DELETE' | 'PATCH';

// Interfaz para logging de requests
export interface ApiRequestLog {
  method: HttpMethod;
  url: string;
  timestamp: Date;
  duration?: number;
  status?: number;
  error?: string;
}
