"use server";

import { routes } from "@/constants/routes";
import { apiClient } from "@/lib/apiClient";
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

  const response = await apiClient.post("insert-fuente", {
    editores,
    frequency,
    id_eje,
    is_monitoring,
    materia,
    organization,
    title,
    url,
  });

  if (response.success) {
    revalidatePath(routes.adminFuentes);
    return { success: "Fuente insertada" };
  }

  return { error: response.error };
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

  const response = await apiClient.put("edit-fuente", {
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

  if (response.success) {
    revalidatePath(routes.adminFuentes);
    return { success: "Fuente Editada" };
  }

  return { error: response.error };
};

export const deleteFuente = async (data: TSDeleteFuenteSchema) => {
  const { id } = data;

  const response = await apiClient.delete(`delete-fuente/${id}`);

  if (response.success) {
    revalidatePath(routes.adminFuentes);
    return { success: "Fuente Eliminada" };
  }

  return { error: response.error };
};

export const startMonitoring = async (fuenteId: number) => {
  const response = await apiClient.get(`start-monitoring/${fuenteId}`);

  if (response.success) {
    return { success: "Fuente monitoreada" };
  }

  return { error: response.error };
};

export const stopMonitoring = async (fuenteId: number) => {
  const response = await apiClient.get(`stop-monitoring/${fuenteId}`);

  if (response.success) {
    return { success: "Monitoreo detenido" };
  }

  return { error: response.error };
};
