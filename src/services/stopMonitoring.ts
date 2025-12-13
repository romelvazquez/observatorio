import { axiosInstance } from "@/lib/utils";
import { handleApiError } from "@/lib/errorHandler";
import { BaseError, NetworkError, BusinessLogicError } from "@/lib/errors";

export const stopMonitoring = async (fuenteId: number) => {
	const endpoint = `stop-monitoring/${fuenteId}`;

	try {
		await axiosInstance.get(endpoint);

		return { success: "Monitoreo detenido" };
	} catch (error) {
		const err: BaseError = handleApiError(error, endpoint);

		// Ejemplo: si el backend manda un BUSINESS_LOGIC_ERROR
		// (por ejemplo, la fuente no estaba en monitoreo)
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
			error: err.message || "Ha ocurrido un error al detener el monitoreo.",
		};
	}
};