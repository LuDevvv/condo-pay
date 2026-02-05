import { apiClient } from '../lib/api-client';
import type { Apartment, CreateApartmentDTO } from '../domain/apartment';

export const ApartmentsApi = {
    async getAll(): Promise<Apartment[]> {
        const { data } = await apiClient.get<Apartment[]>('/apartments');
        return data;
    },

    async getById(id: string): Promise<Apartment> {
        const { data } = await apiClient.get<Apartment>(`/apartments/${id}`);
        return data;
    },

    async create(dto: CreateApartmentDTO): Promise<void> {
        await apiClient.post('/apartments', dto);
    },
};
