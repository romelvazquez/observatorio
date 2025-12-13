"use server";

import { routes } from "@/constants/routes";
import { axiosInstance } from "@/lib/utils";
import { TSSignUpSchema } from "@/schemas/user";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { handleApiError } from "@/lib/errorHandler";
import {
	BaseError,
	ValidationError,
	NetworkError,
	ConflictRequestError,
} from "@/lib/errors";

export const signup = async (data: TSSignUpSchema) => {
	const { password, email, first_name, last_name, organization, role, username } = data;

	const endpoint = "signup";

	try {
		const response = await axiosInstance.post(endpoint, {
			password,
			email,
			first_name,
			last_name,
			organization,
			role,
			username,
		});

		if (!response) {
			throw new Error("Error al registrar la cuenta");
		}

		revalidatePath(routes.adminUsers);
		// Si quieres redirigir después de crear la cuenta:
		// redirect(routes.adminUsers);

		return { success: "Cuenta creada con éxito" };
	} catch (error) {
		const err: BaseError = handleApiError(error, endpoint);

		// Errores de validación (campos inválidos, etc.)
		if (err instanceof ValidationError) {
			return {
				error: err.message,
				fields: err.fields,
			};
		}

		// Conflictos típicos de signup (usuario/correo ya existente)
		if (err instanceof ConflictRequestError) {
			return {
				error: err.message || "El usuario o correo ya está registrado.",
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
			error: err.message || "Error al crear la cuenta.",
		};
	}
};
