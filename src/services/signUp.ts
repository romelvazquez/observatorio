'use server'

import { routes } from "@/constants/routes";
import { apiClient } from "@/lib/apiClient";
import { TSSignUpSchema } from "@/schemas/user";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";

export const signup = async (data: TSSignUpSchema) => {
  const { password, email, first_name, last_name, organization, role, username } = data;

  const response = await apiClient.post("signup", {
    password,
    email,
    first_name,
    last_name,
    organization,
    role,
    username,
  });

  if (response.success) {
    revalidatePath(routes.adminUsers);
    redirect(routes.adminUsers);
  }

  return { error: "Signup failed: " + response.error };
};
