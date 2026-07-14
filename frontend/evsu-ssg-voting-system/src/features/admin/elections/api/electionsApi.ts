import { apiClient } from "../../../../api/client.ts";
import { normalizeElection } from "./normalizeElection";

export interface Election {
  id: number;
  title: string;
  description?: string;
  startDate: string | Date;
  endDate: string | Date;
  createdBy: string;
  createdAt: string;
  isActivated: boolean;
  isBackground: boolean;
}

export interface ElectionPosition {
  id: number;
  election: number;
  position: number;
  position_name: string;
  max_votes: number;
  created_at?: string;
  updated_at?: string;
}

const baseURL = "/elections/";

function mapElection(data: unknown): Election {
  return normalizeElection(data as Record<string, unknown>);
}

export const electionsApi = {
  getAll: async (
    page = 1,
    pageSize = 10
  ): Promise<{ results: Election[]; total: number }> => {
    const res = await apiClient.get(baseURL, {
      params: { page, page_size: pageSize },
    });
    const payload = res.data as { results?: unknown[]; total?: number };
    return {
      results: (payload.results ?? []).map(mapElection),
      total: payload.total ?? 0,
    };
  },

  create: async (data: Partial<Election>): Promise<Election> => {
    const res = await apiClient.post(baseURL, data);
    return mapElection(res.data);
  },

  update: async (id: number, data: Partial<Election>): Promise<Election> => {
    const res = await apiClient.patch(`${baseURL}${id}/`, data);
    return mapElection(res.data);
  },

  activate: async (id: number): Promise<Election> => {
    const res = await apiClient.post(`${baseURL}${id}/activate/`);
    return mapElection(res.data);
  },

  deactivate: async (id: number): Promise<Election> => {
    const res = await apiClient.post(`${baseURL}${id}/deactivate/`);
    return mapElection(res.data);
  },

  endElection: async (id: number): Promise<Election> => {
    return electionsApi.deactivate(id);
  },

  setBackground: async (id: number): Promise<Election> => {
    const res = await apiClient.post(`${baseURL}${id}/background/`);
    return mapElection(res.data);
  },

  getBackground: async (): Promise<Election> => {
    const res = await apiClient.get(`${baseURL}current-background/`);
    return mapElection(res.data);
  },

  getActivated: async (): Promise<Election | null> => {
    try {
      const res = await apiClient.get(`${baseURL}current-activated/`);
      return mapElection(res.data);
    } catch {
      const { results } = await electionsApi.getAll(1, 100);
      return results.find((e) => e.isActivated) ?? null;
    }
  },

  getElectionPositions: async (electionId: number) => {
    const res = await apiClient.get(`${baseURL}${electionId}/positions/`);
    return res.data as ElectionPosition[];
  },

  addPositionToElection: async (
    electionId: number,
    data: { position: number; max_votes: number }
  ): Promise<ElectionPosition> => {
    const res = await apiClient.post(
      `${baseURL}${electionId}/add_position/`,
      data
    );
    return res.data;
  },

  updateElectionPosition: async (
    electionId: number,
    electionPositionId: number,
    data: { max_votes: number }
  ): Promise<ElectionPosition> => {
    const res = await apiClient.patch(
      `${baseURL}${electionId}/positions/${electionPositionId}/`,
      data
    );
    return res.data;
  },

  removePositionFromElection: async (
    electionId: number,
    electionPositionId: number
  ): Promise<void> => {
    await apiClient.delete(
      `${baseURL}${electionId}/delete-position/${electionPositionId}/`
    );
  },

  delete: async (id: number): Promise<void> => {
    await apiClient.delete(`${baseURL}${id}/`);
  },
};
