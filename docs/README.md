## Manejo de errores en llamadas a API

El proyecto centraliza el manejo de errores de API en `src/lib/errorHandler.ts` y utiliza clases de error tipadas definidas en `src/lib/errors.ts`.  
Esto permite:

- Tener mensajes de error consistentes hacia la UI.
- Distinguir tipos de errores (validación, red, negocio, etc.).
- Tener un único punto de logging.

### Arquitectura

- **`src/lib/errors.ts`**  
  Define una jerarquía de errores:

  - Errores HTTP:
    - `ApiError`
    - `BadRequestError` (400)
    - `UnauthorizedRequestError` (401)
    - `ForbiddenRequestError` (403)
    - `NotFoundRequestError` (404)
    - `TimeoutRequestError` (408)
    - `ConflictRequestError` (409)
    - `TooManyRequestsError` (429)
    - `InternalServerRequestError` (500)
    - `ServiceUnavailableRequestError` (503)
    - `GatewayTimeoutRequestError` (504)
  - Errores de validación:
    - `ValidationError`
  - Errores de red:
    - `NetworkError`
    - `DNSResolveError`
    - `SSLError`
    - `ConnectionRefusedError`
    - `ConnectionAbortedError`
  - Errores semánticos / negocio / formato:
    - `ParseError`
    - `InvalidFormatError`
    - `MissingFieldError`
    - `DataCorruptionError`
    - `BusinessLogicError`
    - `InvariantError`
    - `StateMachineError`
  - Errores de autenticación:
    - `TokenExpiredError`
    - `InvalidTokenError`
  - Errores de archivos / storage:
    - `FileSizeLimitError`
    - `FileTypeError`
    - `StorageError`
  - Errores de base de datos:
    - `DatabaseConnectionError`
    - `QueryError`
  - Errores de configuración:
    - `EnvironmentVariableError`
    - `MisconfigurationError`
    - `DependencyError`
  - Fallback:
    - `UnknownError`
    - `BaseError` (clase base)

- **`src/lib/errorHandler.ts`**  
  Expone la función:

  ```ts
  export const handleApiError = (error: unknown, endpoint: string): BaseError => { ... }
  ```

  Responsabilidades:

  1. **Normalizar errores de Axios / cliente HTTP**  
     - Si no hay `error.response`, se asume fallo de red y se devuelven:
       - `DNSResolveError`, `SSLError`, `ConnectionRefusedError`, `ConnectionAbortedError` o `NetworkError` genérico, dependiendo del mensaje.
     - Si hay `error.response.status`, se mapea a los errores HTTP (`BadRequestError`, `UnauthorizedRequestError`, etc.).

  2. **Procesar errores de validación**  
     - Si la respuesta tiene `data.fields`, devuelve un `ValidationError` con:
       - `message`
       - `fields: Record<string, string>`

  3. **Procesar errores semánticos**  
     - Si `data.error` viene con códigos como:
       - `PARSE_ERROR`, `INVALID_FORMAT`, `MISSING_FIELD`, etc.
     - Se mapean a las clases específicas (por ejemplo `BusinessLogicError`, `FileSizeLimitError`, `TokenExpiredError`, etc.).

  4. **Fallback genérico**  
     - Si hay `status` pero no coinciden las reglas anteriores → `ApiError`.
     - Si no hay nada reconocible → `UnknownError`.

### Logging consistente

`errorHandler` incluye una función interna `logApiError` que centraliza el logging:

```ts
function logApiError(rawError: any, normalizedError: BaseError, endpoint: string) {
  console.error("[API ERROR]", {
    endpoint,
    name: normalizedError.name,
    message: normalizedError.message,
    rawMessage: rawError?.message,
    status: rawError?.response?.status,
    url: rawError?.config?.url,
    method: rawError?.config?.method,
    data: rawError?.response?.data,
  });
}
```

Cada vez que `handleApiError` normaliza un error, llama a `logApiError`.  
De esta forma:

- No se hace `console.error` en cada servicio.
- Para cambiar el sistema de logging (por ejemplo, integrar Sentry), solo hay que modificar `logApiError`.

### Uso en servicios y server actions

Todos los servicios que llaman a APIs usan `handleApiError` en sus `catch`, por ejemplo:

```ts
import { axiosInstance } from "@/lib/utils";
import { handleApiError } from "@/lib/errorHandler";
import {
  BaseError,
  ValidationError,
  NetworkError,
  ConflictRequestError,
} from "@/lib/errors";

export const updateUser = async (data: TSEditUserSchema) => {
  const { id, email, first_name, last_name, organization, role, username } = data;
  const endpoint = "edit-user";

  try {
    const response = await axiosInstance.put(endpoint, {
      id,
      email,
      first_name,
      last_name,
      organization,
      role,
      username,
    });

    if (!response) {
      throw new Error("Error al editar el usuario");
    }

    return { success: "Usuario editado con éxito" };
  } catch (error) {
    const err: BaseError = handleApiError(error, endpoint);

    if (err instanceof ValidationError) {
      return {
        error: err.message,
        fields: err.fields,
      };
    }

    if (err instanceof ConflictRequestError) {
      return {
        error: err.message || "El usuario o correo ya está en uso.",
      };
    }

    if (err instanceof NetworkError) {
      return {
        error: "No se pudo conectar con el servidor. Inténtalo más tarde.",
      };
    }

    return {
      error: err.message || "Ha ocurrido un error al editar el usuario.",
    };
  }
};
```

Otros servicios siguen el mismo patrón:

- `login`, `logout`, `signup`
- `insertEje`, `updateEje`, `deleteEje`
- `createBoletin`
- `startMonitoring`, `stopMonitoring`
- `updateUser`, `deleteUser`
- etc.

### Tests de manejo de errores

Los tests de `handleApiError` viven junto al código de la librería:

- Archivo: `src/lib/errorHandler.test.ts`
- Framework: **Jest** (configurado en `package.json` con `"test": "jest"`)

Ejemplo de tests:

```ts
import { handleApiError } from "./errorHandler";
import {
  BadRequestError,
  NetworkError,
  DNSResolveError,
  UnauthorizedRequestError,
  ValidationError,
} from "./errors";

describe("handleApiError", () => {
  const endpoint = "test-endpoint";
  const originalConsoleError = console.error;

  beforeAll(() => {
    // Silenciar logs [API ERROR] durante estos tests
    console.error = jest.fn();
  });

  afterAll(() => {
    console.error = originalConsoleError;
  });

  it("devuelve BadRequestError para status 400", () => {
    const axiosLikeError = {
      response: {
        status: 400,
        data: { message: "Lo que venga del backend da igual aquí" },
      },
      config: { url: "/api/test", method: "get" },
      message: "Request failed with status code 400",
    };

    const err = handleApiError(axiosLikeError, endpoint);
    expect(err).toBeInstanceOf(BadRequestError);
    expect(err.message).toBe("Solicitud inválida");
  });

  it("devuelve UnauthorizedRequestError para status 401", () => {
    const axiosLikeError = {
      response: {
        status: 401,
        data: { message: "Unauthorized" },
      },
      config: { url: "/api/test", method: "get" },
      message: "Request failed with status code 401",
    };

    const err = handleApiError(axiosLikeError, endpoint);
    expect(err).toBeInstanceOf(UnauthorizedRequestError);
  });

  it("devuelve ValidationError cuando hay fields", () => {
    const axiosLikeError = {
      response: {
        status: 422,
        data: {
          message: "Error de validación",
          fields: { email: "Email inválido" },
        },
      },
      config: { url: "/api/test", method: "post" },
      message: "Unprocessable Entity",
    };

    const err = handleApiError(axiosLikeError, endpoint);
    expect(err).toBeInstanceOf(ValidationError);
    expect((err as ValidationError).fields).toEqual({
      email: "Email inválido",
    });
  });

  it("devuelve DNSResolveError cuando el mensaje contiene 'dns'", () => {
    const networkError = {
      message: "getaddrinfo ENOTFOUND api.example.com dns error",
    };

    const err = handleApiError(networkError, endpoint);
    expect(err).toBeInstanceOf(DNSResolveError);
  });

  it("devuelve NetworkError cuando no hay response ni palabras clave", () => {
    const networkError = {
      message: "Network Error",
    };

    const err = handleApiError(networkError, endpoint);
    expect(err).toBeInstanceOf(NetworkError);
  });
});
```

#### Ejecutar solo los tests de manejo de errores

Para correr únicamente estos tests:

```bash
npm test -- src/lib/errorHandler.test.ts
# o
npx jest src/lib/errorHandler.test.ts
```

---

Con este sistema:

- Los servicios solo se preocupan por traducir errores normalizados a mensajes para la UI.
- El detalle de HTTP/Axios/logging está aislado en `errorHandler`.
- Hay tests unitarios que aseguran que el mapeo de errores se mantenga consistente.