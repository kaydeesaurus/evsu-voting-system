import { apiClient } from '../../../api/client';

interface LoginData {
    username: string;
    password: string;
}

export interface AuthUserResponse {
    id: number;
    username: string;
    email: string;
    role: string;
    first_name: string;
    middle_name: string | null;
    last_name: string;
    program_id: number | null;
    program_name: string | null;
    college_name: string | null;
}

interface LoginResponse {
    access: string;
    refresh: string;
    user: AuthUserResponse;
}

interface RegisterData {
    username: string;
    email: string;
    first_name: string;
    middle_name: string;
    last_name: string;
    password: string;
}

export const register = async (data: RegisterData): Promise<void> => {
    await apiClient.post('/auth/register/', data);
}

export const login = async (data: LoginData): Promise<LoginResponse> => {
    const response = await apiClient.post<LoginResponse>('/auth/login/', data);
    return response.data;
}

export const getMe = async (): Promise<AuthUserResponse> => {
    const response = await apiClient.get<AuthUserResponse>('/auth/me/');
    return response.data;
}

export interface MeProfileUpdatePayload {
    email?: string;
    first_name?: string;
    middle_name?: string;
    last_name?: string;
    current_password?: string;
    new_password?: string;
}

export const updateMe = async (
    data: MeProfileUpdatePayload
): Promise<AuthUserResponse> => {
    const response = await apiClient.patch<AuthUserResponse>('/auth/me/', data);
    return response.data;
}

export const PROFILE_UPDATED_EVENT = 'evsu-profile-updated';