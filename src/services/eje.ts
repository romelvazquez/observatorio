"use server";

import { routes } from "@/constants/routes";
import { axiosInstance } from "@/lib/utils";
import { handleApiError } from "@/lib/errorHandler";
import { BaseError, ValidationError, NetworkError } from "@/lib/errors";
import {
	TSDeleteEjeSchema,
	TSInsertEjeSchema,
	TSUpdateEjeSchema,
} from "@/schemas/ejes";
import { revalidatePath } from "next/cache";

export const insertEje = async (data: TSInsertEjeSchema) => {
	const { nombre_eje, esta_activo } = data;

	const endpoint = "insert-eje";

	try {
		await axiosInstance.post(endpoint, {
			nombre_eje,
			esta_activo,
		});

		revalidatePath(routes.adminEstadisticas);
		return { success: "Eje insertado" };
	} catch (error) {
		const err: BaseError = handleApiError(error, endpoint);

		if (err instanceof ValidationError) {
			return { error: err.message, fields: err.fields };
		}

		if (err instanceof NetworkError) {
			return {
				error: "No se pudo conectar con el servidor. Inténtalo más tarde.",
			};
		}

		return { error: err.message || "Ha ocurrido un error al insertar el eje." };
	}
};

export const updateEje = async (data: TSUpdateEjeSchema) => {
	const { id_eje, nombre_eje, esta_activo } = data;

	const endpoint = "edit-eje";

	try {
		await axiosInstance.put(endpoint, {
			id_eje,
			esta_activo,
			nombre_eje,
		});

		revalidatePath(routes.adminEstadisticas);

		return { success: "Eje editado" };
	} catch (error) {
		const err: BaseError = handleApiError(error, endpoint);

		if (err instanceof ValidationError) {
			return { error: err.message, fields: err.fields };
		}

		if (err instanceof NetworkError) {
			return {
				error: "No se pudo conectar con el servidor. Inténtalo más tarde.",
			};
		}

		return { error: err.message || "Ha ocurrido un error al editar el eje." };
	}
};

export const deleteEje = async (data: TSDeleteEjeSchema) => {
	const { id_eje } = data;

	const endpoint = `delete-eje/${id_eje}`;

	try {
		await axiosInstance.delete(endpoint);

		revalidatePath(routes.adminEstadisticas);

		return { success: "Eje eliminado" };
	} catch (error) {
		const err: BaseError = handleApiError(error, endpoint);

		if (err instanceof NetworkError) {
			return {
				error: "No se pudo conectar con el servidor. Inténtalo más tarde.",
			};
		}

		return { error: err.message || "Ha ocurrido un error al eliminar el eje." };
	}
};