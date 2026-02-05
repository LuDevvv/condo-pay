import { apiClient } from '../lib/api-client';
import type {
    Fee,
    GenerateFeeDTO,
    GenerateBulkFeesDTO,
    BulkFeeGenerationResult,
    PayFeeDTO,
} from '../domain/fee';
import type { Payment } from '../domain/payment';

export const FeesApi = {
    async getAll(): Promise<Fee[]> {
        const { data } = await apiClient.get<Fee[]>('/fees');
        return data;
    },

    async getByApartment(apartmentId: string): Promise<Fee[]> {
        const { data } = await apiClient.get<Fee[]>(`/fees/apartment/${apartmentId}`);
        return data;
    },

    async getById(id: string): Promise<Fee> {
        const { data } = await apiClient.get<Fee>(`/fees/${id}`);
        return data;
    },

    async generate(dto: GenerateFeeDTO): Promise<Fee> {
        const { data } = await apiClient.post<Fee>('/fees/generate', dto);
        return data;
    },

    async generateBulk(dto: GenerateBulkFeesDTO): Promise<BulkFeeGenerationResult> {
        const { data } = await apiClient.post<BulkFeeGenerationResult>('/fees/generate-bulk', dto);
        return data;
    },

    async pay(feeId: string, dto: PayFeeDTO): Promise<Payment> {
        const { data } = await apiClient.post<Payment>(`/fees/${feeId}/pay`, dto);
        return data;
    },

    async uploadVoucher(feeId: string, file: File): Promise<void> {
        const formData = new FormData();
        formData.append('voucher', file);

        await apiClient.post(`/fees/${feeId}/voucher`, formData, {
            headers: {
                'Content-Type': 'multipart/form-data',
            },
        });
    },
};
