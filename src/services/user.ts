"use server";

import { routes } from "@/constants/routes";
import { axiosInstance } from "@/lib/utils";
import { handleApiError } from "@/lib/errorHandler";
import {
	BaseError,
	ValidationError,
	NetworkError,
	ConflictRequestError,
} from "@/lib/errors";
import { TSDeleteUserSchema, TSEditUserSchema } from "@/schemas/user";
import { revalidatePath } from "next/cache";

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

		// Si quieres revalidar la lista de usuarios:
		// revalidatePath(routes.adminUsers);

		return { success: "Usuario editado con éxito" };
	} catch (error) {
		const err: BaseError = handleApiError(error, endpoint);

		// Errores de validación de campos
		if (err instanceof ValidationError) {
			return {
				error: err.message,
				fields: err.fields,
			};
		}

		// Conflictos típicos (email/username ya usados, etc.)
		if (err instanceof ConflictRequestError) {
			return {
				error: err.message || "El usuario o correo ya está en uso.",
			};
		}

		// Error de red
		if (err instanceof NetworkError) {
			return {
				error: "No se pudo conectar con el servidor. Inténtalo más tarde.",
			};
		}

		// Fallback genérico
		return {
			error: err.message || "Ha ocurrido un error al editar el usuario.",
		};
	}
};

export const deleteUser = async (data: TSDeleteUserSchema) => {
	const { id } = data;
	const endpoint = `delete-user/${id}`;

	try {
		await axiosInstance.delete(endpoint);

		revalidatePath(routes.adminUsers);
		return { success: "Usuario eliminado" };
	} catch (error) {
		const err: BaseError = handleApiError(error, endpoint);

		if (err instanceof NetworkError) {
			return {
				error: "No se pudo conectar con el servidor. Inténtalo más tarde.",
			};
		}

		return {
			error: err.message || "Ha ocurrido un error al eliminar el usuario.",
		};
	}
};
