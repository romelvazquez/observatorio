import { apiClient } from "@/lib/apiClient";
import { cookies } from "next/headers";
import { jwtDecode, JwtPayload } from "jwt-decode";

interface UserData {
  id: number;
  username: string;
  email: string;
  first_name: string;
  last_name: string;
  role: string;
  organization: string;
}

export const getAuth = async (): Promise<UserData | null> => {
  const cookieStore = cookies();
  const token = cookieStore.get("access_token")?.value;

  if (!token) {
    return null;
  }

  // Decodificar el token y tiparlo como JwtPayload
  const decodedToken = jwtDecode<JwtPayload>(token);

  // Verificar si exp está definido y si ha expirado
  const currentTime = Math.floor(Date.now() / 1000);
  if (!decodedToken.exp || decodedToken.exp < currentTime) {
    return null;
  }

  const response = await apiClient.get<UserData>("api/get-user-from-token/", {
    headers: {
      Authorization: `Bearer ${token}`,
    },
  });

  if (response.success) {
    return response.data;
  }

  console.error("[getAuth] Error:", response.error);
  return null;
};
