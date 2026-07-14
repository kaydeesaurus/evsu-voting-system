import { apiClient } from "../../../../api/client";

export interface FaceScanStatus {
  enabled: boolean;
  enrolled: boolean;
  verified: boolean;
  verified_until: string | null;
  verify_window_minutes?: number;
  message?: string | null;
}

export const faceScanApi = {
  getStatus: async (): Promise<FaceScanStatus> => {
    const res = await apiClient.get<FaceScanStatus>("/face/status/");
    return res.data;
  },

  getConfig: async (): Promise<{ enabled: boolean }> => {
    const res = await apiClient.get<{ enabled: boolean }>("/face/config/");
    return res.data;
  },

  enroll: async (blobs: Blob[]): Promise<FaceScanStatus & { message: string }> => {
    const form = new FormData();
    blobs.forEach((blob, i) => {
      form.append("images", blob, `enroll-${i}.jpg`);
    });
    const res = await apiClient.post("/face/enroll/", form, {
      headers: { "Content-Type": "multipart/form-data" },
    });
    return res.data;
  },

  verify: async (blobs: Blob[]): Promise<FaceScanStatus & { message: string }> => {
    const form = new FormData();
    blobs.forEach((blob, i) => {
      form.append("images", blob, `verify-${i}.jpg`);
    });
    const res = await apiClient.post("/face/verify/", form, {
      headers: { "Content-Type": "multipart/form-data" },
    });
    return res.data;
  },
};
