/**
 * Cliente HTTP mejorado con manejo de errores unificado y retry logic
 */

import { axiosInstance } from '@/lib/utils';
import { handleApiError, isRetryableError, getRetryDelay } from '@/lib/errorHandler';
import {
  ApiResponse,
  RequestConfig,
  RetryConfig,
  DEFAULT_RETRY_CONFIG,
} from '@/types/api';

class ApiClient {
  private retryConfig: RetryConfig;

  constructor(config?: Partial<RetryConfig>) {
    this.retryConfig = { ...DEFAULT_RETRY_CONFIG, ...config };
  }

  /**
   * Realiza una petición GET
   */
  async get<T>(path: string, config?: RequestConfig): Promise<ApiResponse<T>> {
    return this.request<T>('GET', path, undefined, config);
  }

  /**
   * Realiza una petición POST
   */
  async post<T, B = unknown>(
    path: string,
    body?: B,
    config?: RequestConfig
  ): Promise<ApiResponse<T>> {
    return this.request<T>('POST', path, body, config);
  }

  /**
   * Realiza una petición PUT
   */
  async put<T, B = unknown>(
    path: string,
    body?: B,
    config?: RequestConfig
  ): Promise<ApiResponse<T>> {
    return this.request<T>('PUT', path, body, config);
  }

  /**
   * Realiza una petición DELETE
   */
  async delete<T>(path: string, config?: RequestConfig): Promise<ApiResponse<T>> {
    return this.request<T>('DELETE', path, undefined, config);
  }

  /**
   * Realiza una petición PATCH
   */
  async patch<T, B = unknown>(
    path: string,
    body?: B,
    config?: RequestConfig
  ): Promise<ApiResponse<T>> {
    return this.request<T>('PATCH', path, body, config);
  }

  /**
   * Método interno para realizar peticiones con retry logic
   */
  private async request<T>(
    method: 'GET' | 'POST' | 'PUT' | 'DELETE' | 'PATCH',
    path: string,
    body?: unknown,
    config?: RequestConfig,
    attemptNumber: number = 0
  ): Promise<ApiResponse<T>> {
    try {
      const axiosConfig = {
        method,
        url: path,
        data: body,
        params: config?.params,
        headers: config?.headers,
        timeout: config?.timeout,
      };

      const { data } = await axiosInstance.request<T>(axiosConfig);

      return {
        success: true,
        data,
      };
    } catch (error) {
      // Verificar si se debe reintentar
      if (
        attemptNumber < this.retryConfig.maxRetries &&
        isRetryableError(error)
      ) {
        const delay = getRetryDelay(attemptNumber, this.retryConfig.retryDelay);

        if (typeof process !== 'undefined' && process.env.NODE_ENV === 'development') {
          console.log(
            `[API Retry] ${method} ${path} - Attempt ${attemptNumber + 1}/${this.retryConfig.maxRetries} after ${delay}ms`
          );
        }

        await this.sleep(delay);
        return this.request<T>(method, path, body, config, attemptNumber + 1);
      }

      // Procesar y retornar error
      const apiError = handleApiError(error, path);
      return {
        success: false,
        error: apiError.message,
        code: apiError.code,
      };
    }
  }

  /**
   * Helper para crear delays
   */
  private sleep(ms: number): Promise<void> {
    return new Promise((resolve) => setTimeout(resolve, ms));
  }

  /**
   * Método para peticiones con FormData (multipart)
   */
  async postFormData<T>(
    path: string,
    formData: FormData,
    config?: RequestConfig
  ): Promise<ApiResponse<T>> {
    try {
      const { data } = await axiosInstance.post<T>(path, formData, {
        headers: {
          'Content-Type': 'multipart/form-data',
          ...config?.headers,
        },
        params: config?.params,
        timeout: config?.timeout,
      });

      return {
        success: true,
        data,
      };
    } catch (error) {
      const apiError = handleApiError(error, path);
      return {
        success: false,
        error: apiError.message,
        code: apiError.code,
      };
    }
  }

  /**
   * Método para peticiones PUT con FormData
   */
  async putFormData<T>(
    path: string,
    formData: FormData,
    config?: RequestConfig
  ): Promise<ApiResponse<T>> {
    try {
      const { data } = await axiosInstance.put<T>(path, formData, {
        headers: {
          'Content-Type': 'multipart/form-data',
          ...config?.headers,
        },
        params: config?.params,
        timeout: config?.timeout,
      });

      return {
        success: true,
        data,
      };
    } catch (error) {
      const apiError = handleApiError(error, path);
      return {
        success: false,
        error: apiError.message,
        code: apiError.code,
      };
    }
  }
}

// Exportar instancia singleton del cliente
export const apiClient = new ApiClient();

// Exportar clase para crear instancias personalizadas
export { ApiClient };
