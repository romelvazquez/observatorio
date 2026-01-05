/**
 * Interceptores de Axios para request/response
 * Este archivo configura los interceptores globales para la instancia de axios
 */

import type { AxiosError, AxiosResponse, InternalAxiosRequestConfig } from 'axios';
import { axiosInstance } from '@/lib/utils';

// Tipo para configuración extendida con metadata
interface ExtendedAxiosRequestConfig extends InternalAxiosRequestConfig {
  metadata?: {
    startTime: number;
  };
}

/**
 * Configura los interceptores de request
 */
const setupRequestInterceptors = () => {
  axiosInstance.interceptors.request.use(
    (config: InternalAxiosRequestConfig): InternalAxiosRequestConfig => {
      // Agregar timestamp para medir duración
      (config as ExtendedAxiosRequestConfig).metadata = {
        startTime: Date.now(),
      };

      // Log de request en desarrollo
      if (typeof process !== 'undefined' && process.env.NODE_ENV === 'development') {
        console.log(
          `[API Request] ${config.method?.toUpperCase()} ${config.url}`
        );
      }

      // Agregar token de autenticación si existe (solo en cliente)
      if (typeof window !== 'undefined') {
        const token = getAuthToken();
        if (token && !config.headers.Authorization) {
          config.headers.Authorization = `Bearer ${token}`;
        }
      }

      return config;
    },
    (error: AxiosError) => {
      console.error('[API Request Error]', error);
      return Promise.reject(error);
    }
  );
};

/**
 * Configura los interceptores de response
 */
const setupResponseInterceptors = () => {
  axiosInstance.interceptors.response.use(
    (response: AxiosResponse): AxiosResponse => {
      // Calcular duración de la petición
      const config = response.config as ExtendedAxiosRequestConfig;
      const duration = config.metadata
        ? Date.now() - config.metadata.startTime
        : 0;

      // Log de respuesta en desarrollo
      if (typeof process !== 'undefined' && process.env.NODE_ENV === 'development') {
        console.log(
          `[API Response] ${response.config.url} - ${response.status} (${duration}ms)`
        );
      }

      return response;
    },
    async (error: AxiosError) => {
      const config = error.config as ExtendedAxiosRequestConfig | undefined;
      const duration = config?.metadata
        ? Date.now() - config.metadata.startTime
        : 0;

      // Log de error en desarrollo
      if (typeof process !== 'undefined' && process.env.NODE_ENV === 'development') {
        console.error(
          `[API Error] ${config?.url} - ${error.response?.status || 'Network Error'} (${duration}ms)`,
          error.response?.data
        );
      }

      // Manejar errores de autenticación (401)
      if (error.response?.status === 401 && typeof window !== 'undefined') {
        const handled = await handleUnauthorizedError();
        if (handled && config) {
          // Reintentar la petición original con nuevo token
          const newToken = getAuthToken();
          if (newToken && config.headers) {
            config.headers.Authorization = `Bearer ${newToken}`;
            return axiosInstance.request(config);
          }
        }
      }

      return Promise.reject(error);
    }
  );
};

/**
 * Obtiene el token de autenticación de las cookies
 */
function getAuthToken(): string | null {
  if (typeof window === 'undefined') return null;

  // Intentar obtener token de cookies usando js-cookie si está disponible
  try {
    const cookies = document.cookie.split(';');
    for (const cookie of cookies) {
      const [name, value] = cookie.trim().split('=');
      if (name === 'access_token') {
        return value;
      }
    }
  } catch {
    return null;
  }

  return null;
}

/**
 * Obtiene el refresh token de las cookies
 */
function getRefreshToken(): string | null {
  if (typeof window === 'undefined') return null;

  try {
    const cookies = document.cookie.split(';');
    for (const cookie of cookies) {
      const [name, value] = cookie.trim().split('=');
      if (name === 'refresh_token') {
        return value;
      }
    }
  } catch {
    return null;
  }

  return null;
}

/**
 * Maneja errores de autenticación intentando refrescar el token
 */
async function handleUnauthorizedError(): Promise<boolean> {
  const refreshToken = getRefreshToken();

  if (!refreshToken) {
    // No hay refresh token, redirigir a login
    clearAuthTokens();
    return false;
  }

  try {
    // Intentar refrescar el token
    const response = await axiosInstance.post('token/refresh/', {
      refresh: refreshToken,
    });

    if (response.data?.access) {
      // Guardar nuevo access token
      setAuthToken(response.data.access);
      return true;
    }
  } catch {
    // Falló el refresh, limpiar tokens
    clearAuthTokens();
  }

  return false;
}

/**
 * Guarda el token de autenticación en cookies
 */
function setAuthToken(token: string): void {
  if (typeof window === 'undefined') return;

  // Configurar cookie con opciones de seguridad
  const expires = new Date();
  expires.setDate(expires.getDate() + 1); // 1 día

  document.cookie = `access_token=${token}; expires=${expires.toUTCString()}; path=/; secure; samesite=strict`;
}

/**
 * Limpia los tokens de autenticación
 */
function clearAuthTokens(): void {
  if (typeof window === 'undefined') return;

  document.cookie =
    'access_token=; expires=Thu, 01 Jan 1970 00:00:00 UTC; path=/;';
  document.cookie =
    'refresh_token=; expires=Thu, 01 Jan 1970 00:00:00 UTC; path=/;';
}

/**
 * Inicializa todos los interceptores
 * Debe llamarse una vez al inicio de la aplicación
 */
export function initializeInterceptors(): void {
  setupRequestInterceptors();
  setupResponseInterceptors();
}

// Auto-inicializar interceptores
initializeInterceptors();

// Exportar funciones útiles
export {
  getAuthToken,
  getRefreshToken,
  setAuthToken,
  clearAuthTokens,
};
