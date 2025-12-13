"use server";

import { routes } from "@/constants/routes";
import { axiosInstance } from "@/lib/utils";
import { handleApiError } from "@/lib/errorHandler";
import {
	BaseError,
	ValidationError,
	NetworkError,
} from "@/lib/errors";
import {
	TSDeleteFuenteSchema,
	TSInsertFuenteSchema,
	TSUpdateFuenteSchema,
} from "@/schemas/fuentes";
import { revalidatePath } from "next/cache";

export const insertFuente = async (data: TSInsertFuenteSchema) => {
	const {
		editores,
		frequency,
		id_eje,
		is_monitoring,
		materia,
		organization,
		title,
		url,
	} = data;

	const endpoint = "insert-fuente";

	try {
		await axiosInstance.post(endpoint, {
			editores,
			frequency,
			id_eje,
			is_monitoring,
			materia,
			organization,
			title,
			url,
		});

		revalidatePath(routes.adminFuentes);
		return { success: "Fuente insertada" };
	} catch (error) {
		const err: BaseError = handleApiError(error, endpoint);

		// Ejemplo: manejar algunos casos específicos (opcional)
		if (err instanceof ValidationError) {
			return {
				error: err.message,
				fields: err.fields,
			};
		}

		if (err instanceof NetworkError) {
			return {
				error: "No se pudo conectar con el servidor. Inténtalo más tarde.",
			};
		}

		// Fallback genérico
		return { error: err.message || "Ha ocurrido un error al insertar la fuente." };
	}
};

export const updateFuente = async (data: TSUpdateFuenteSchema) => {
	const {
		id,
		editores,
		frequency,
		id_eje,
		is_monitoring,
		materia,
		organization,
		title,
		url,
	} = data;

	const endpoint = "edit-fuente";

	try {
		await axiosInstance.put(endpoint, {
			id,
			editores,
			frequency,
			id_eje,
			is_monitoring,
			materia,
			organization,
			title,
			url,
		});

		revalidatePath(routes.adminFuentes);

		return { success: "Fuente editada" };
	} catch (error) {
		const err: BaseError = handleApiError(error, endpoint);

		if (err instanceof ValidationError) {
			return {
				error: err.message,
				fields: err.fields,
			};
		}

		if (err instanceof NetworkError) {
			return {
				error: "No se pudo conectar con el servidor. Inténtalo más tarde.",
			};
		}

		return { error: err.message || "Ha ocurrido un error al editar la fuente." };
	}
};

export const deleteFuente = async (data: TSDeleteFuenteSchema) => {
	const { id } = data;
	const endpoint = `delete-fuente/${id}`;

	try {
		await axiosInstance.delete(endpoint);

		revalidatePath(routes.adminFuentes);

		return { success: "Fuente eliminada" };
	} catch (error) {
		const err: BaseError = handleApiError(error, endpoint);

		if (err instanceof NetworkError) {
			return {
				error: "No se pudo conectar con el servidor. Inténtalo más tarde.",
			};
		}

		return { error: err.message || "Ha ocurrido un error al eliminar la fuente." };
	}
};

export const startMonitoring = async (fuenteId: number) => {
	const endpoint = `start-monitoring/${fuenteId}`;

	try {
		await axiosInstance.get(endpoint);
		return { succes: "Fuente monitoreada" };
	} catch (error) {
		const err: BaseError = handleApiError(error, endpoint);

		if (err instanceof NetworkError) {
			return {
				error: "No se pudo conectar con el servidor. Inténtalo más tarde.",
			};
		}

		return { error: err.message || "Ha ocurrido un error al iniciar el monitoreo." };
	}
};

export const stopMonitoring = async (fuenteId: number) => {
	const endpoint = `stop-monitoring/${fuenteId}`;

	try {
		await axiosInstance.get(endpoint);
		return { succes: "Monitoreo detenido" };
	} catch (error) {
		const err: BaseError = handleApiError(error, endpoint);

		if (err instanceof NetworkError) {
			return {
				error: "No se pudo conectar con el servidor. Inténtalo más tarde.",
			};
		}

		return { error: err.message || "Ha ocurrido un error al detener el monitoreo." };
	}
};