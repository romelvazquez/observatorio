import { axiosInstance } from "@/lib/utils";
import { handleApiError } from "@/lib/errorHandler";
import { BaseError, NetworkError, BusinessLogicError } from "@/lib/errors";

export const startMonitoring = async (fuenteId: number) => {
	const endpoint = `start-monitoring/${fuenteId}`;

	try {
		await axiosInstance.get(endpoint);

		return { success: "Fuente puesta en monitoreo" };
	} catch (error) {
		const err: BaseError = handleApiError(error, endpoint);

		// Ejemplo: si el backend manda un BUSINESS_LOGIC_ERROR (p.ej. ya está en monitoreo)
		if (err instanceof BusinessLogicError) {
			return { error: err.message };
		}

		// Error de red
		if (err instanceof NetworkError) {
			return {
				error: "No se pudo conectar con el servidor. Inténtalo más tarde.",
			};
		}

		// Fallback genérico
		return {
			error: err.message || "Ha ocurrido un error al iniciar el monitoreo.",
		};
	}
};