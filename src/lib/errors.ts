// src/lib/errors.ts

// Clase base para todos los errores personalizados
export class BaseError extends Error {
	constructor(message: string) {
		super(message);

		
		Object.setPrototypeOf(this, new.target.prototype);

		
		if (Error.captureStackTrace) {
			Error.captureStackTrace(this, new.target);
		}
	}
}

// BASE

export class ApiError extends BaseError {
	constructor(
		message: string,
		public code: number,
		public endpoint: string,
		public details?: unknown
	) {
		super(message);
		this.name = "ApiError";
	}
}

// Validación general
export class ValidationError extends BaseError {
	constructor(
		message: string,
		public fields?: Record<string, string>
	) {
		super(message);
		this.name = "ValidationError";
	}
}

// Error sin respuesta del servidor
export class NetworkError extends BaseError {
	constructor(message = "No se pudo conectar con el servidor") {
		super(message);
		this.name = "NetworkError";
	}
}

// HTTP errors basados en ApiError

export class BadRequestError extends ApiError {
	constructor(endpoint: string, details?: unknown) {
		super("Solicitud inválida", 400, endpoint, details);
		this.name = "BadRequestError";
	}
}

export class UnauthorizedRequestError extends ApiError {
	constructor(endpoint: string, details?: unknown) {
		super("No autorizado", 401, endpoint, details);
		this.name = "UnauthorizedRequestError";
	}
}

export class ForbiddenRequestError extends ApiError {
	constructor(endpoint: string, details?: unknown) {
		super("Acceso denegado", 403, endpoint, details);
		this.name = "ForbiddenRequestError";
	}
}

export class NotFoundRequestError extends ApiError {
	constructor(endpoint: string, details?: unknown) {
		super("Recurso no encontrado", 404, endpoint, details);
		this.name = "NotFoundRequestError";
	}
}

export class TimeoutRequestError extends ApiError {
	constructor(endpoint: string, details?: unknown) {
		super("Tiempo de espera agotado", 408, endpoint, details);
		this.name = "TimeoutRequestError";
	}
}

export class ConflictRequestError extends ApiError {
	constructor(endpoint: string, details?: unknown) {
		super("Conflicto en la solicitud", 409, endpoint, details);
		this.name = "ConflictRequestError";
	}
}

export class TooManyRequestsError extends ApiError {
	constructor(endpoint: string, details?: unknown) {
		super("Demasiadas solicitudes", 429, endpoint, details);
		this.name = "TooManyRequestsError";
	}
}

export class InternalServerRequestError extends ApiError {
	constructor(endpoint: string, details?: unknown) {
		super("Error interno del servidor", 500, endpoint, details);
		this.name = "InternalServerRequestError";
	}
}

export class ServiceUnavailableRequestError extends ApiError {
	constructor(endpoint: string, details?: unknown) {
		super("Servicio temporalmente no disponible", 503, endpoint, details);
		this.name = "ServiceUnavailableRequestError";
	}
}

export class GatewayTimeoutRequestError extends ApiError {
	constructor(endpoint: string, details?: unknown) {
		super("El servidor tardó demasiado en responder", 504, endpoint, details);
		this.name = "GatewayTimeoutRequestError";
	}
}

// NETWORK ERRORS

export class DNSResolveError extends BaseError {
	constructor(message = "No se pudo resolver el dominio del servidor") {
		super(message);
		this.name = "DNSResolveError";
	}
}

export class SSLError extends BaseError {
	constructor(message = "Error de certificado SSL") {
		super(message);
		this.name = "SSLError";
	}
}

export class ConnectionRefusedError extends BaseError {
	constructor(message = "Conexión rechazada por el servidor") {
		super(message);
		this.name = "ConnectionRefusedError";
	}
}

export class ConnectionAbortedError extends BaseError {
	constructor(message = "La conexión fue abortada") {
		super(message);
		this.name = "ConnectionAbortedError";
	}
}

// DATA ERRORS

export class ParseError extends BaseError {
	constructor(message = "Error al interpretar los datos del servidor") {
		super(message);
		this.name = "ParseError";
	}
}

export class InvalidFormatError extends BaseError {
	constructor(message = "Formato de datos incorrecto") {
		super(message);
		this.name = "InvalidFormatError";
	}
}

export class MissingFieldError extends BaseError {
	constructor(message = "Faltan campos obligatorios") {
		super(message);
		this.name = "MissingFieldError";
	}
}

export class DataCorruptionError extends BaseError {
	constructor(message = "Los datos están corruptos o incompletos") {
		super(message);
		this.name = "DataCorruptionError";
	}
}

// AUTH / TOKEN ERRORS

export class TokenExpiredError extends BaseError {
	constructor(message = "El token ha expirado") {
		super(message);
		this.name = "TokenExpiredError";
	}
}

export class InvalidTokenError extends BaseError {
	constructor(message = "El token es inválido") {
		super(message);
		this.name = "InvalidTokenError";
	}
}

// BUSINESS / DOMAIN ERRORS

export class BusinessLogicError extends BaseError {
	constructor(message = "Error de lógica de negocio") {
		super(message);
		this.name = "BusinessLogicError";
	}
}

export class InvariantError extends BaseError {
	constructor(message = "La operación viola una regla del sistema") {
		super(message);
		this.name = "InvariantError";
	}
}

export class StateMachineError extends BaseError {
	constructor(message = "Transición de estado no permitida") {
		super(message);
		this.name = "StateMachineError";
	}
}

// STORAGE / FILE ERRORS

export class FileSizeLimitError extends BaseError {
	constructor(message = "El archivo excede el límite permitido") {
		super(message);
		this.name = "FileSizeLimitError";
	}
}

export class FileTypeError extends BaseError {
	constructor(message = "El tipo de archivo no es permitido") {
		super(message);
		this.name = "FileTypeError";
	}
}

export class StorageError extends BaseError {
	constructor(message = "Error al almacenar el archivo") {
		super(message);
		this.name = "StorageError";
	}
}

// DATABASE ERRORS

export class DatabaseConnectionError extends BaseError {
	constructor(message = "Error al conectar con la base de datos") {
		super(message);
		this.name = "DatabaseConnectionError";
	}
}

export class QueryError extends BaseError {
	constructor(message = "Error ejecutando la consulta en la base de datos") {
		super(message);
		this.name = "QueryError";
	}
}

// CONFIGURATION ERRORS

export class EnvironmentVariableError extends BaseError {
	constructor(variable: string) {
		super(`La variable de entorno '${variable}' no está configurada`);
		this.name = "EnvironmentVariableError";
	}
}

export class MisconfigurationError extends BaseError {
	constructor(message = "Configuración incorrecta del sistema") {
		super(message);
		this.name = "MisconfigurationError";
	}
}

export class DependencyError extends BaseError {
	constructor(message = "Falta una dependencia necesaria") {
		super(message);
		this.name = "DependencyError";
	}
}

// FALLBACK

export class UnknownError extends BaseError {
	constructor(message = "Ha ocurrido un error desconocido") {
		super(message);
		this.name = "UnknownError";
	}
}
    