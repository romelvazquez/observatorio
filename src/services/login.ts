import { apiClient } from "@/lib/apiClient";
import { TSLoginSchema } from "@/schemas/user";
import Cookies from "js-cookie";

interface LoginResponse {
  access: string;
  refresh: string;
}

export const login = async (data: TSLoginSchema) => {
  const { password, username } = data;

  const response = await apiClient.post<LoginResponse>("login", {
    password,
    username,
  });

  if (response.success) {
    Cookies.set("access_token", response.data.access, {
      secure: true,
      sameSite: "Strict",
      expires: 1,
    });
    Cookies.set("refresh_token", response.data.refresh, {
      secure: true,
      sameSite: "Strict",
      expires: 7,
    });

    return { success: "Login successful" };
  }

  return { error: response.error || "Login failed" };
};
