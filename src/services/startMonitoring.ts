import { apiClient } from "@/lib/apiClient";

export const startMonitoring = async (fuenteId: number) => {
  const response = await apiClient.get(`start-monitoring/${fuenteId}`);

  if (response.success) {
    return { success: "Monitoreo iniciado" };
  }

  return { error: response.error };
};