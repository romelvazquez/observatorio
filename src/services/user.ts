'use server';

import { routes } from "@/constants/routes";
import { apiClient } from "@/lib/apiClient";
import { TSDeleteUserSchema, TSEditUserSchema } from "@/schemas/user";
import { revalidatePath } from "next/cache";

export const updateUser = async (data: TSEditUserSchema) => {
  const { id, email, first_name, last_name, organization, role, username } = data;

  const response = await apiClient.put("edit-user", {
    id,
    email,
    first_name,
    last_name,
    organization,
    role,
    username,
  });

  if (response.success) {
    return { success: "Usuario editado con éxito" };
  }

  return { error: "Update failed: " + response.error };
};

export const deleteUser = async (data: TSDeleteUserSchema) => {
  const { id } = data;

  const response = await apiClient.delete(`delete-user/${id}`);

  if (response.success) {
    revalidatePath(routes.adminUsers);
    return { success: "Usuario Eliminado" };
  }

  return { error: "Error: " + response.error };
};
