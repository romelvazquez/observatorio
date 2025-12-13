"use server";

import { routes } from "@/constants/routes";
import { axiosInstance } from "@/lib/utils";
import { handleApiError } from "@/lib/errorHandler";
import {
	BaseError,
	ValidationError,
	NetworkError,
	FileSizeLimitError,
	FileTypeError,
} from "@/lib/errors";
import { TSCreateBoletinSchema } from "@/schemas/boletines";
import { revalidatePath } from "next/cache";

// Función para crear un boletín
export const createBoletin = async (data: TSCreateBoletinSchema) => {
	const { title, image, theme, published_by, labels, content } = data;

	const endpoint = "boletines/create";

	try {
		// Asegurarse de que theme y published_by sean números
		const themeNumber = Number(theme);
		const publishedByNumber = Number(published_by);

		if (isNaN(themeNumber) || isNaN(publishedByNumber)) {
			return {
				error: "El tema y el publicado por deben ser números válidos.",
			};
		}

		// Crear FormData para manejar los archivos
		const formData = new FormData();
		formData.append("title", title);
		formData.append("theme", themeNumber.toString());
		formData.append("published_by", publishedByNumber.toString());
		formData.append("content", content);

		if (image) formData.append("image", image);
		if (labels) formData.append("labels", JSON.stringify(labels));

		const response = await axiosInstance.post(endpoint, formData, {
			headers: {
				"Content-Type": "multipart/form-data",
			},
		});

		if (!response) {
			throw new Error("Error al crear el boletín");
		}

		revalidatePath(routes.boletines);
		return { success: "Boletín creado con éxito" };
	} catch (error) {
		const err: BaseError = handleApiError(error, endpoint);

		// Errores de validación del backend (por ejemplo, campos inválidos)
		if (err instanceof ValidationError) {
			return {
				error: err.message,
				fields: err.fields,
			};
		}

		// Errores de archivo
		if (err instanceof FileSizeLimitError) {
			return { error: "La imagen excede el tamaño máximo permitido." };
		}

		if (err instanceof FileTypeError) {
			return { error: "El tipo de archivo de la imagen no es válido." };
		}

		// Error de red
		if (err instanceof NetworkError) {
			return {
				error: "No se pudo conectar con el servidor. Inténtalo más tarde.",
			};
		}

		// Fallback genérico usando el mensaje del error normalizado
		return {
			error: err.message || "Error al crear el boletín.",
		};
	}
};


