import { apiClient } from "../../../api/client";

export interface VoterProfile {
  id: number;
  username: string;
  email: string;
  role: string;
  first_name: string;
  middle_name: string | null;
  last_name: string;
  program_id: number | null;
  program_name: string | null;
  college_id: number | null;
  college_name: string | null;
}

const baseURL = "/auth/me/";

export const voterProfileApi = {
  getMe: async (): Promise<VoterProfile> => {
    const res = await apiClient.get(baseURL);
    return res.data;
  },

  confirmProgram: async (programId: number): Promise<VoterProfile> => {
    const res = await apiClient.patch(baseURL, { program_id: programId });
    return res.data;
  },
};
