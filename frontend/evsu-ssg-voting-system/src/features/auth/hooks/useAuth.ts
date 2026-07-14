import { useState } from 'react';
import { login as loginApi } from '../api/authApi';
import { register as registerApi } from '../api/authApi';
import { clearFaceScanLocal, setProgramConfirmed } from '../../voter/constants';
import { syncFaceScanFromServer } from '../../voter/face_scan/hooks/useFaceScanStatus';
import { clearAuthSession } from '../../../shared/utils/authSession';

export interface AuthUser {
    id: number;
    username: string;
    email: string;
    role: string;
    first_name?: string;
    last_name?: string;
    program_id?: number | null;
    program_name?: string | null;
    college_name?: string | null;
}

export function useAuth() {
    const [user, setUser] = useState<AuthUser | null>(null);

    const login = async (username: string, password: string) => {
        try {
            const response = await loginApi({ username, password });
            localStorage.setItem('access_token', response.access);
            localStorage.setItem('refresh_token', response.refresh);
            localStorage.setItem('role', response.user.role);
            setProgramConfirmed(false);
            clearFaceScanLocal();
            setUser(response.user);
            if (response.user.role === 'voter') {
                await syncFaceScanFromServer();
            }
            return response.user;
        } catch (error) {
            console.error('Login failed:', error);
            throw error;
        }
    };

    const logout = () => {
        clearAuthSession();
        setUser(null);
    }

    const register = async (data: {
        username: string;
        email: string;
        first_name: string;
        middle_name: string;
        last_name: string;
        password: string;
    }) => {
        try {
            await registerApi(data);
        } catch (error) {
            console.error('Registration failed:', error);
            throw error;
        }
    }

    return { user, login, logout, register };
}