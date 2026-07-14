import { apiClient } from "../../../../api/client";
import type {
  CreateCandidatePayload,
  UpdateCandidatePayload,
} from "./candidates.types";

const baseURL = "/candidates/";

export interface CandidateDTO {
  id: number;
  position_id?: number;
  full_name: string;
  first_name?: string;
  last_name?: string;
  middle_name?: string | null;
  position_name: string;
  party_name: string;
}

export const candidatesApi = {
  // ✅ GET ALL (with pagination + filters)
  getAll: async (
    page = 1,
    pageSize = 10,
    filters?: {
      search?: string;
      position?: string | null;
      party?: string | null;
      election_id?: number | null;
    }
  ): Promise<{ results: CandidateDTO[]; total: number }> => {
    const res = await apiClient.get(baseURL, {
      params: {
        page,
        page_size: pageSize,
        search: filters?.search || undefined,
        position: filters?.position || undefined,
        party: filters?.party || undefined,
        election_id: filters?.election_id ?? undefined,
      },
    });

    return res.data;
  },

  // ✅ GET ONE (optional but useful for edit page)
  getById: async (id: number): Promise<CandidateDTO> => {
    const res = await apiClient.get(`${baseURL}${id}/`);
    return res.data;
  },

  // ✅ CREATE
  create: async (data: CreateCandidatePayload) => {
    const res = await apiClient.post(baseURL, data);
    return res.data;
  },

  // ✅ UPDATE (PATCH = partial update like your form)
  update: async (id: number, data: UpdateCandidatePayload) => {
    const res = await apiClient.patch(`${baseURL}${id}/`, data);
    return res.data;
  },

  // ✅ DELETE
  delete: async (id: number) => {
    await apiClient.delete(`${baseURL}${id}/`);
  },
};