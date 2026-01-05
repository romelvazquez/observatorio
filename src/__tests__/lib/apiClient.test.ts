/**
 * Tests para apiClient y errorHandler
 */

import { apiClient } from '@/lib/apiClient';
import { handleApiError, isRetryableError, getRetryDelay } from '@/lib/errorHandler';
import { axiosInstance } from '@/lib/utils';
import { AxiosError, AxiosHeaders } from 'axios';

// Mock de axiosInstance
jest.mock('@/lib/utils', () => ({
  axiosInstance: {
    request: jest.fn(),
    post: jest.fn(),
    put: jest.fn(),
  },
}));

const mockedAxiosInstance = axiosInstance as jest.Mocked<typeof axiosInstance>;

describe('ApiClient', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  describe('get', () => {
    it('debe retornar success: true cuando la petición es exitosa', async () => {
      const mockData = { id: 1, name: 'Test' };
      (mockedAxiosInstance.request as jest.Mock).mockResolvedValueOnce({
        data: mockData,
      });

      const result = await apiClient.get<typeof mockData>('/test');

      expect(result).toEqual({
        success: true,
        data: mockData,
      });
      expect(mockedAxiosInstance.request).toHaveBeenCalledWith({
        method: 'GET',
        url: '/test',
        data: undefined,
        params: undefined,
        headers: undefined,
        timeout: undefined,
      });
    });

    it('debe retornar success: false cuando la petición falla', async () => {
      const axiosError = new AxiosError('Request failed');
      axiosError.response = {
        status: 404,
        data: { detail: 'Not found' },
        statusText: 'Not Found',
        headers: {},
        config: { headers: new AxiosHeaders() },
      };

      (mockedAxiosInstance.request as jest.Mock).mockRejectedValueOnce(axiosError);

      const result = await apiClient.get('/test');

      expect(result.success).toBe(false);
      if (!result.success) {
        expect(result.code).toBe(404);
      }
    });

    it('debe pasar parámetros de query correctamente', async () => {
      const mockData = { results: [] };
      (mockedAxiosInstance.request as jest.Mock).mockResolvedValueOnce({
        data: mockData,
      });

      await apiClient.get('/test', { params: { page: 1, limit: 10 } });

      expect(mockedAxiosInstance.request).toHaveBeenCalledWith(
        expect.objectContaining({
          params: { page: 1, limit: 10 },
        })
      );
    });
  });

  describe('post', () => {
    it('debe enviar datos correctamente', async () => {
      const mockData = { id: 1 };
      const body = { name: 'Test', value: 123 };
      (mockedAxiosInstance.request as jest.Mock).mockResolvedValueOnce({
        data: mockData,
      });

      const result = await apiClient.post('/test', body);

      expect(result).toEqual({
        success: true,
        data: mockData,
      });
      expect(mockedAxiosInstance.request).toHaveBeenCalledWith({
        method: 'POST',
        url: '/test',
        data: body,
        params: undefined,
        headers: undefined,
        timeout: undefined,
      });
    });
  });

  describe('put', () => {
    it('debe enviar datos de actualización correctamente', async () => {
      const mockData = { updated: true };
      const body = { id: 1, name: 'Updated' };
      (mockedAxiosInstance.request as jest.Mock).mockResolvedValueOnce({
        data: mockData,
      });

      const result = await apiClient.put('/test/1', body);

      expect(result).toEqual({
        success: true,
        data: mockData,
      });
      expect(mockedAxiosInstance.request).toHaveBeenCalledWith({
        method: 'PUT',
        url: '/test/1',
        data: body,
        params: undefined,
        headers: undefined,
        timeout: undefined,
      });
    });
  });

  describe('delete', () => {
    it('debe eliminar correctamente', async () => {
      const mockData = { deleted: true };
      (mockedAxiosInstance.request as jest.Mock).mockResolvedValueOnce({
        data: mockData,
      });

      const result = await apiClient.delete('/test/1');

      expect(result).toEqual({
        success: true,
        data: mockData,
      });
      expect(mockedAxiosInstance.request).toHaveBeenCalledWith({
        method: 'DELETE',
        url: '/test/1',
        data: undefined,
        params: undefined,
        headers: undefined,
        timeout: undefined,
      });
    });
  });

  describe('postFormData', () => {
    it('debe enviar FormData correctamente', async () => {
      const mockData = { uploaded: true };
      const formData = new FormData();
      formData.append('file', 'test');

      (mockedAxiosInstance.post as jest.Mock).mockResolvedValueOnce({
        data: mockData,
      });

      const result = await apiClient.postFormData('/upload', formData);

      expect(result).toEqual({
        success: true,
        data: mockData,
      });
      expect(mockedAxiosInstance.post).toHaveBeenCalledWith(
        '/upload',
        formData,
        expect.objectContaining({
          headers: expect.objectContaining({
            'Content-Type': 'multipart/form-data',
          }),
        })
      );
    });
  });
});

describe('ErrorHandler', () => {
  describe('handleApiError', () => {
    it('debe procesar errores de Axios con respuesta', () => {
      const axiosError = new AxiosError('Request failed');
      axiosError.response = {
        status: 400,
        data: { detail: 'Bad request message' },
        statusText: 'Bad Request',
        headers: {},
        config: { headers: new AxiosHeaders() },
      };

      const result = handleApiError(axiosError, '/test');

      expect(result.message).toBe('Bad request message');
      expect(result.code).toBe(400);
    });

    it('debe usar mensajes por defecto para códigos de estado conocidos', () => {
      const axiosError = new AxiosError('Request failed');
      axiosError.response = {
        status: 401,
        data: {},
        statusText: 'Unauthorized',
        headers: {},
        config: { headers: new AxiosHeaders() },
      };

      const result = handleApiError(axiosError, '/test');

      expect(result.message).toBe('No autorizado. Por favor inicia sesión nuevamente.');
      expect(result.code).toBe(401);
    });

    it('debe manejar errores de red', () => {
      const axiosError = new AxiosError('Network Error');
      axiosError.request = {};

      const result = handleApiError(axiosError, '/test');

      expect(result.message).toBe('Error de conexión. Verifica tu conexión a internet.');
    });

    it('debe manejar errores de timeout', () => {
      const axiosError = new AxiosError('timeout of 5000ms exceeded');
      axiosError.code = 'ECONNABORTED';
      axiosError.request = {};

      const result = handleApiError(axiosError, '/test');

      expect(result.message).toBe('La solicitud ha expirado. Intenta nuevamente.');
    });

    it('debe manejar errores genéricos de JavaScript', () => {
      const error = new Error('Something went wrong');

      const result = handleApiError(error, '/test');

      expect(result.message).toBe('Something went wrong');
    });

    it('debe manejar errores desconocidos', () => {
      const result = handleApiError('Unknown error', '/test');

      expect(result.message).toBe('Ha ocurrido un error inesperado.');
    });
  });

  describe('isRetryableError', () => {
    it('debe retornar true para errores de red', () => {
      const axiosError = new AxiosError('Network Error');
      axiosError.request = {};

      expect(isRetryableError(axiosError)).toBe(true);
    });

    it('debe retornar true para códigos de estado reintentables', () => {
      const retryCodes = [408, 429, 500, 502, 503, 504];

      retryCodes.forEach((code) => {
        const axiosError = new AxiosError('Error');
        axiosError.response = {
          status: code,
          data: {},
          statusText: '',
          headers: {},
          config: { headers: new AxiosHeaders() },
        };

        expect(isRetryableError(axiosError)).toBe(true);
      });
    });

    it('debe retornar false para errores 400', () => {
      const axiosError = new AxiosError('Bad Request');
      axiosError.response = {
        status: 400,
        data: {},
        statusText: 'Bad Request',
        headers: {},
        config: { headers: new AxiosHeaders() },
      };

      expect(isRetryableError(axiosError)).toBe(false);
    });

    it('debe retornar false para errores no-Axios', () => {
      expect(isRetryableError(new Error('Generic error'))).toBe(false);
      expect(isRetryableError('string error')).toBe(false);
      expect(isRetryableError(null)).toBe(false);
    });
  });

  describe('getRetryDelay', () => {
    it('debe calcular delay con backoff exponencial', () => {
      expect(getRetryDelay(0, 1000)).toBe(1000);
      expect(getRetryDelay(1, 1000)).toBe(2000);
      expect(getRetryDelay(2, 1000)).toBe(4000);
      expect(getRetryDelay(3, 1000)).toBe(8000);
    });

    it('debe tener un máximo de 30 segundos', () => {
      expect(getRetryDelay(10, 1000)).toBe(30000);
      expect(getRetryDelay(20, 1000)).toBe(30000);
    });
  });
});
