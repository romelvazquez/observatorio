'use server';

import { routes } from "@/constants/routes";
import { apiClient } from "@/lib/apiClient";
import { TSCreateBoletinSchema } from "@/schemas/boletines";
import { revalidatePath } from "next/cache";

// Función para crear un boletín
export const createBoletin = async (data: TSCreateBoletinSchema) => {
  const { title, image, theme, published_by, labels, content } = data;

  // Asegurarse de que theme y published_by sean números
  const themeNumber = Number(theme);
  const publishedByNumber = Number(published_by);

  if (isNaN(themeNumber) || isNaN(publishedByNumber)) {
    return { error: "El tema y el publicado por deben ser números válidos." };
  }

  // Crear FormData para manejar los archivos
  const formData = new FormData();
  formData.append("title", title);
  formData.append("theme", themeNumber.toString());
  formData.append("published_by", publishedByNumber.toString());
  formData.append("content", content);

  if (image) formData.append("image", image);
  if (labels) formData.append("labels", JSON.stringify(labels));

  const response = await apiClient.postFormData("boletines/create", formData);

  if (response.success) {
    revalidatePath(routes.boletines);
    return { success: "Boletín creado con éxito" };
  }

  return { error: "Error al crear el boletín: " + response.error };
};


