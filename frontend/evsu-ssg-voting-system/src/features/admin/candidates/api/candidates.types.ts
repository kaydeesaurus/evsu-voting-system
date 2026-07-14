// ✅ API Response
export interface Candidate {
  id: number;
  user: string;
  position: number;
  party?: number;
  election?: number;
  createdAt?: string;
}

// ✅ CREATE payload
export interface CreateCandidatePayload {
  user_id: number;
  position_id: number;
  party_id: number;
}

// ✅ UPDATE payload
export interface UpdateCandidatePayload {
  user_id?: number;
  position_id?: number;
  party_id?: number;
}