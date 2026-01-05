'use server'

import { routes } from "@/constants/routes";
import { apiClient } from "@/lib/apiClient";
import {
  TSDeleteEjeSchema,
  TSInsertEjeSchema,
  TSUpdateEjeSchema,
} from "@/schemas/ejes";
import { revalidatePath } from "next/cache";

export const insertEje = async (data: TSInsertEjeSchema) => {
  const { nombre_eje, esta_activo } = data;

  const response = await apiClient.post("insert-eje", {
    nombre_eje,
    esta_activo,
  });

  if (response.success) {
    revalidatePath(routes.adminEstadisticas);
    return { success: "Eje insertado" };
  }

  return { error: response.error };
};

export const updateEje = async (data: TSUpdateEjeSchema) => {
  const { id_eje, nombre_eje, esta_activo } = data;

  const response = await apiClient.put("edit-eje", {
    id_eje,
    esta_activo,
    nombre_eje,
  });

  if (response.success) {
    revalidatePath(routes.adminEstadisticas);
    return { success: "Eje Editado" };
  }

  return { error: response.error };
};

export const deleteEje = async (data: TSDeleteEjeSchema) => {
  const { id_eje } = data;

  const response = await apiClient.delete(`delete-eje/${id_eje}`);

  if (response.success) {
    revalidatePath(routes.adminEstadisticas);
    return { success: "Eje Eliminado" };
  }

  return { error: response.error };
};