import axios, { AxiosError } from 'axios';

export const apiClient = axios.create({
    baseURL: process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8787',
    headers: {
        'Content-Type': 'application/json',
    },
});

// Admin token management
let adminToken: string | null = null;

export const setAdminToken = (token: string) => {
    adminToken = token;
    if (typeof window !== 'undefined') {
        localStorage.setItem('admin_token', token);
    }
};

export const getAdminToken = (): string | null => {
    if (!adminToken && typeof window !== 'undefined') {
        adminToken = localStorage.getItem('admin_token');
    }
    return adminToken;
};

// Request interceptor for admin routes
apiClient.interceptors.request.use((config) => {
    const token = getAdminToken();
    if (token && (config.url?.includes('/generate') || config.url?.includes('/apartments'))) {
        config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
});

// Response interceptor
apiClient.interceptors.response.use(
    (response) => response,
    (error: AxiosError) => {
        if (error.response) {
            return Promise.reject(error.response.data);
        }
        return Promise.reject(error);
    }
);

// Error handler helper
export const handleApiError = (error: unknown): string => {
    if (axios.isAxiosError(error)) {
        const axiosError = error as AxiosError<{ error: string }>;

        if (axiosError.response?.data?.error) {
            return axiosError.response.data.error;
        }

        if (axiosError.response?.status === 409) {
            return 'Conflict: This action cannot be performed in the current state';
        }

        if (axiosError.response?.status === 401) {
            return 'Unauthorized: Invalid admin credentials';
        }

        if (axiosError.response?.status === 404) {
            return 'Not found';
        }

        return axiosError.message || 'An error occurred';
    }

    return 'Unknown error occurred';
};
