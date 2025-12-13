import { axiosInstance } from "@/lib/utils";
import { TSLoginSchema } from "@/schemas/user";
import Cookies from "js-cookie";
import { handleApiError } from "@/lib/errorHandler";
import {
	BaseError,
	ValidationError,
	NetworkError,
	UnauthorizedRequestError,
	InvalidTokenError,
} from "@/lib/errors";

export const login = async (data: TSLoginSchema) => {
	const { password, username } = data;
	const endpoint = "login";

	try {
		const response = await axiosInstance.post(endpoint, { password, username });

		if (!response) {
			throw new Error("Error al iniciar sesión");
		}

		Cookies.set("access_token", response.data.access, {
			secure: true,
			sameSite: "Strict",
			expires: 1,
		});
		Cookies.set("refresh_token", response.data.refresh, {
			secure: true,
			sameSite: "Strict",
			expires: 7,
		});

		return { success: "Inicio de sesión exitoso" };
	} catch (error) {
		const err: BaseError = handleApiError(error, endpoint);

		// Credenciales inválidas / no autorizado
		if (err instanceof UnauthorizedRequestError || err instanceof InvalidTokenError) {
			return { error: "Usuario o contraseña incorrectos." };
		}

		// Errores de validación desde el backend
		if (err instanceof ValidationError) {
			return {
				error: err.message,
				fields: err.fields,
			};
		}

		// Error de red
		if (err instanceof NetworkError) {
			return {
				error: "No se pudo conectar con el servidor. Inténtalo más tarde.",
			};
		}

		// Fallback genérico
		return { error: err.message || "Error al iniciar sesión." };
	}
};