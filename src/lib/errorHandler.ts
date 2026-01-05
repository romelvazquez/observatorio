/**
 * Manejador centralizado de errores de API
 */

import type { AxiosError } from 'axios';
import { ProcessedApiError } from '@/types/api';

// Mensajes de error personalizados según código de estado
const ERROR_MESSAGES: Record<number, string> = {
  400: 'Solicitud inválida. Verifica los datos enviados.',
  401: 'No autorizado. Por favor inicia sesión nuevamente.',
  403: 'No tienes permisos para realizar esta acción.',
  404: 'El recurso solicitado no fue encontrado.',
  408: 'La solicitud ha expirado. Intenta nuevamente.',
  409: 'Conflicto con el estado actual del recurso.',
  422: 'Los datos enviados no son válidos.',
  429: 'Demasiadas solicitudes. Espera un momento.',
  500: 'Error interno del servidor. Intenta más tarde.',
  502: 'Error de comunicación con el servidor.',
  503: 'Servicio no disponible temporalmente.',
  504: 'El servidor no respondió a tiempo.',
};

// Mensajes de error para errores de red
const NETWORK_ERROR_MESSAGE = 'Error de conexión. Verifica tu conexión a internet.';
const TIMEOUT_ERROR_MESSAGE = 'La solicitud ha expirado. Intenta nuevamente.';
const UNKNOWN_ERROR_MESSAGE = 'Ha ocurrido un error inesperado.';

/**
 * Procesa errores de Axios y los convierte en un formato unificado
 */
export function handleApiError(error: unknown, path?: string): ProcessedApiError {
  // Log del error para debugging
  if (typeof process !== 'undefined' && process.env.NODE_ENV === 'development') {
    console.error(`[API Error] ${path || 'Unknown path'}:`, error);
  }

  // Verificar si es un error de Axios
  if (isAxiosError(error)) {
    return handleAxiosError(error);
  }

  // Error genérico de JavaScript
  if (error instanceof Error) {
    return {
      message: error.message || UNKNOWN_ERROR_MESSAGE,
      originalError: error,
    };
  }

  // Error desconocido
  return {
    message: UNKNOWN_ERROR_MESSAGE,
    originalError: error,
  };
}

/**
 * Type guard para verificar si es un error de Axios
 */
function isAxiosError(error: unknown): error is AxiosError {
  return (
    typeof error === 'object' &&
    error !== null &&
    'isAxiosError' in error &&
    (error as AxiosError).isAxiosError === true
  );
}

/**
 * Maneja específicamente errores de Axios
 */
function handleAxiosError(error: AxiosError): ProcessedApiError {
  // Error de respuesta del servidor
  if (error.response) {
    const status = error.response.status;
    const responseData = error.response.data as Record<string, unknown> | undefined;

    // Intentar obtener mensaje de error del backend
    const backendMessage = extractBackendErrorMessage(responseData);

    return {
      message: backendMessage || ERROR_MESSAGES[status] || UNKNOWN_ERROR_MESSAGE,
      code: status,
      originalError: error,
    };
  }

  // Error de solicitud (no se pudo enviar)
  if (error.request) {
    // Error de timeout
    if (error.code === 'ECONNABORTED') {
      return {
        message: TIMEOUT_ERROR_MESSAGE,
        originalError: error,
      };
    }

    // Error de red
    return {
      message: NETWORK_ERROR_MESSAGE,
      originalError: error,
    };
  }

  // Error de configuración
  return {
    message: error.message || UNKNOWN_ERROR_MESSAGE,
    originalError: error,
  };
}

/**
 * Extrae el mensaje de error del cuerpo de respuesta del backend
 */
function extractBackendErrorMessage(
  data: Record<string, unknown> | undefined
): string | null {
  if (!data) return null;

  // Formatos comunes de error del backend
  const possibleFields = ['detail', 'message', 'error', 'errors', 'msg'];

  for (const field of possibleFields) {
    if (typeof data[field] === 'string') {
      return data[field] as string;
    }

    // Si es un array de errores
    if (Array.isArray(data[field]) && data[field].length > 0) {
      const firstError = data[field][0];
      if (typeof firstError === 'string') {
        return firstError;
      }
      if (typeof firstError === 'object' && firstError !== null) {
        return (firstError as Record<string, string>).message || 
               (firstError as Record<string, string>).msg || 
               null;
      }
    }
  }

  return null;
}

/**
 * Verifica si un código de estado indica que se debe reintentar
 */
export function isRetryableError(error: unknown): boolean {
  if (!isAxiosError(error)) return false;

  // Errores de red son reintentables
  if (!error.response) return true;

  // Códigos de estado reintentables
  const retryableStatusCodes = [408, 429, 500, 502, 503, 504];
  return retryableStatusCodes.includes(error.response.status);
}

/**
 * Crea un delay para retry con backoff exponencial
 */
export function getRetryDelay(attemptNumber: number, baseDelay: number = 1000): number {
  return Math.min(baseDelay * Math.pow(2, attemptNumber), 30000);
}
