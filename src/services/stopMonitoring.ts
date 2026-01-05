import { apiClient } from "@/lib/apiClient";

export const stopMonitoring = async (fuenteId: number) => {
  const response = await apiClient.get(`stop-monitoring/${fuenteId}`);

  if (response.success) {
    return { success: "Monitoreo detenido" };
  }

  return { error: response.error };
};