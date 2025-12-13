import Cookies from "js-cookie";
import { axiosInstance } from "@/lib/utils";
import { handleApiError } from "@/lib/errorHandler";
import {
	BaseError,
	NetworkError,
	UnauthorizedRequestError,
} from "@/lib/errors";

export const logout = async () => {
	const endpoint = "logout";

	try {
		const response = await axiosInstance.post(endpoint);

		if (!response) {
			throw new Error("Error al cerrar sesión");
		}

		// Siempre borramos cookies en el cliente
		Cookies.remove("access_token", { secure: true, sameSite: "Strict" });
		Cookies.remove("refresh_token", { secure: true, sameSite: "Strict" });

		return { success: "Logout exitoso" };
	} catch (error) {
		const err: BaseError = handleApiError(error, endpoint);

		if (err instanceof NetworkError) {
			return {
				error: "No se pudo contactar con el servidor para cerrar sesión.",
			};
		}

		if (err instanceof UnauthorizedRequestError) {
			// Aunque el backend diga 401, borramos cookies igualmente
			Cookies.remove("access_token", { secure: true, sameSite: "Strict" });
			Cookies.remove("refresh_token", { secure: true, sameSite: "Strict" });
			return { success: "Sesión cerrada." };
		}

		return { error: err.message || "Error al cerrar sesión." };
	}
};
