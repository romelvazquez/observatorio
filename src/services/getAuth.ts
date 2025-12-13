import { axiosInstance } from "@/lib/utils";
import { cookies } from "next/headers";
import { jwtDecode, JwtPayload } from "jwt-decode";
import { handleApiError } from "@/lib/errorHandler";
import { BaseError } from "@/lib/errors";

export const getAuth = async () => {
	const cookieStore = cookies();
	const token = cookieStore.get("access_token")?.value;

	if (!token) {
		return null; // No autenticado
	}

	// Decodificar el token y tiparlo como JwtPayload
	const decodedToken = jwtDecode<JwtPayload>(token);

	// Verificar expiración del token
	const currentTime = Math.floor(Date.now() / 1000);
	if (!decodedToken.exp || decodedToken.exp < currentTime) {
		return null; // Token expirado o sin exp
	}

	const endpoint = "api/get-user-from-token/";

	try {
		const response = await axiosInstance.get(endpoint, {
			headers: {
				Authorization: `Bearer ${token}`,
			},
		});

		if (!response) {
			throw new Error("Error al obtener los datos del usuario");
		}

		return response.data;
	} catch (error) {
		const err: BaseError = handleApiError(error, endpoint);

		console.error(err);
		return null;
	}
};
