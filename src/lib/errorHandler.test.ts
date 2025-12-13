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

	it("devuelve BadRequestError para status 400", () => {
		const axiosLikeError = {
			response: {
				status: 400,
				data: { message: "Bad request" },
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