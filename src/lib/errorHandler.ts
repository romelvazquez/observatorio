import {
	ApiError,
	BadRequestError,
	UnauthorizedRequestError,
	ForbiddenRequestError,
	NotFoundRequestError,
	TimeoutRequestError,
	ConflictRequestError,
	TooManyRequestsError,
	InternalServerRequestError,
	ServiceUnavailableRequestError,
	GatewayTimeoutRequestError,

	ValidationError,
	NetworkError,
	DNSResolveError,
	SSLError,
	ConnectionRefusedError,
	ConnectionAbortedError,

	ParseError,
	InvalidFormatError,
	MissingFieldError,
	DataCorruptionError,

	TokenExpiredError,
	InvalidTokenError,

	BusinessLogicError,
	InvariantError,
	StateMachineError,

	FileSizeLimitError,
	FileTypeError,
	StorageError,

	DatabaseConnectionError,
	QueryError,

	EnvironmentVariableError,
	MisconfigurationError,
	DependencyError,

	UnknownError,
	BaseError,
} from "./errors";

type HttpClientError = unknown;

// Punto único de logging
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

export const handleApiError = (
	error: HttpClientError,
	endpoint: string
): BaseError => {
	const err = error as any;

	//Sin respuesta del servidor (network / client-side)
	if (!err?.response) {
		const message: string = String(err?.message || "").toLowerCase();

		let normalized: BaseError;

		if (message.includes("dns")) {
			normalized = new DNSResolveError();
		} else if (message.includes("ssl")) {
			normalized = new SSLError();
		} else if (message.includes("refused")) {
			normalized = new ConnectionRefusedError();
		} else if (message.includes("aborted")) {
			normalized = new ConnectionAbortedError();
		} else {
			// No hay más pistas: error genérico de red
			normalized = new NetworkError();
		}

		logApiError(err, normalized, endpoint);
		return normalized;
	}

	//Respuesta HTTP del servidor
	const status: number = err.response.status;
	const data: any = err.response.data;

	let normalized: BaseError | null = null;

	switch (status) {
		case 400:
			normalized = new BadRequestError(endpoint, data);
			break;
		case 401:
			normalized = new UnauthorizedRequestError(endpoint, data);
			break;
		case 403:
			normalized = new ForbiddenRequestError(endpoint, data);
			break;
		case 404:
			normalized = new NotFoundRequestError(endpoint, data);
			break;
		case 408:
			normalized = new TimeoutRequestError(endpoint, data);
			break;
		case 409:
			normalized = new ConflictRequestError(endpoint, data);
			break;
		case 429:
			normalized = new TooManyRequestsError(endpoint, data);
			break;
		case 500:
			normalized = new InternalServerRequestError(endpoint, data);
			break;
		case 503:
			normalized = new ServiceUnavailableRequestError(endpoint, data);
			break;
		case 504:
			normalized = new GatewayTimeoutRequestError(endpoint, data);
			break;
	}

	// Errores de validación
	if (!normalized && data?.fields) {
		normalized = new ValidationError(
			data?.message || "Error de validación",
			data.fields as Record<string, string>
		);
	}

	// Errores semánticos / de negocio / de formato
	if (!normalized) {
		switch (data?.error) {
			case "PARSE_ERROR":
				normalized = new ParseError(data?.details);
				break;

			case "INVALID_FORMAT":
				normalized = new InvalidFormatError(data?.details);
				break;

			case "MISSING_FIELD":
				normalized = new MissingFieldError(data?.details);
				break;

			case "DATA_CORRUPTION":
				normalized = new DataCorruptionError(data?.details);
				break;

			case "TOKEN_EXPIRED":
				normalized = new TokenExpiredError();
				break;

			case "INVALID_TOKEN":
				normalized = new InvalidTokenError();
				break;

			case "BUSINESS_LOGIC_ERROR":
				normalized = new BusinessLogicError(data?.details);
				break;

			case "INVARIANT_ERROR":
				normalized = new InvariantError(data?.details);
				break;

			case "STATE_MACHINE_ERROR":
				normalized = new StateMachineError(data?.details);
				break;

			case "FILE_SIZE_LIMIT":
				normalized = new FileSizeLimitError();
				break;

			case "FILE_TYPE_INVALID":
				normalized = new FileTypeError();
				break;

			case "STORAGE_ERROR":
				normalized = new StorageError();
				break;

			case "DB_CONNECTION":
				normalized = new DatabaseConnectionError();
				break;

			case "DB_QUERY":
				normalized = new QueryError(data?.details);
				break;

			case "MISSING_ENV":
				normalized = new EnvironmentVariableError(data?.variable);
				break;

			case "MISCONFIGURATION":
				normalized = new MisconfigurationError();
				break;

			case "DEPENDENCY_ERROR":
				normalized = new DependencyError();
				break;
		}
	}

	// Fallback genérico
	if (!normalized && status) {
		normalized = new ApiError(
			data?.message || "Error desconocido",
			status,
			endpoint,
			data
		);
	}

	// Error totalmente desconocido
	if (!normalized) {
		normalized = new UnknownError(
			data?.message || "Ha ocurrido un error desconocido"
		);
	}

	logApiError(err, normalized, endpoint);
	return normalized;
};