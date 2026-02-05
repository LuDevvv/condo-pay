'use client';

import { useQuery, useMutation, useQueryClient, useQueries } from '@tanstack/react-query';
import { FeesApi } from '../services/fees.api';
import type { GenerateFeeDTO, GenerateBulkFeesDTO, PayFeeDTO } from '../domain/fee';

// Added getAll hook
export const useFees = () => {
    return useQuery({
        queryKey: ['fees'],
        queryFn: () => FeesApi.getAll(),
    });
};

export const useFeesByApartment = (apartmentId: string) => {
    return useQuery({
        queryKey: ['fees', 'apartment', apartmentId],
        queryFn: () => FeesApi.getByApartment(apartmentId),
        enabled: !!apartmentId,
    });
};

export const useFeesForApartments = (apartments: { id: string }[] | undefined) => {
    return useQueries({
        queries: (apartments || []).map((apt) => ({
            queryKey: ['fees', 'apartment', apt.id],
            queryFn: () => FeesApi.getByApartment(apt.id),
            enabled: !!apt.id,
        })),
    });
};

export const useFee = (feeId: string) => {
    return useQuery({
        queryKey: ['fee', feeId],
        queryFn: () => FeesApi.getById(feeId),
        enabled: !!feeId,
    });
};

export const useGenerateFee = () => {
    const queryClient = useQueryClient();

    return useMutation({
        mutationFn: (dto: GenerateFeeDTO) => FeesApi.generate(dto),
        onSuccess: (_, variables) => {
            // Invalidate fees for this apartment
            queryClient.invalidateQueries({ queryKey: ['fees', 'apartment', variables.apartmentId] });
            queryClient.invalidateQueries({ queryKey: ['fees'] }); // Invalidate general list too
            queryClient.invalidateQueries({ queryKey: ['dashboard'] });
        },
    });
};

export const useGenerateBulkFees = () => {
    const queryClient = useQueryClient();

    return useMutation({
        mutationFn: (dto: GenerateBulkFeesDTO) => FeesApi.generateBulk(dto),
        onSuccess: () => {
            // Invalidate all fee queries
            queryClient.invalidateQueries({ queryKey: ['fees'] });
            queryClient.invalidateQueries({ queryKey: ['dashboard'] });
        },
    });
};

export const usePayFee = () => {
    const queryClient = useQueryClient();

    return useMutation({
        mutationFn: ({ feeId, dto }: { feeId: string; dto: PayFeeDTO }) =>
            FeesApi.pay(feeId, dto),
        onSuccess: (_, { feeId }) => {
            queryClient.invalidateQueries({ queryKey: ['fee', feeId] });
            queryClient.invalidateQueries({ queryKey: ['fees'] });
            queryClient.invalidateQueries({ queryKey: ['dashboard'] });
        },
    });
};

export const useUploadVoucher = () => {
    const queryClient = useQueryClient();

    return useMutation({
        mutationFn: ({ feeId, file }: { feeId: string; file: File }) =>
            FeesApi.uploadVoucher(feeId, file),
        onSuccess: (_, { feeId }) => {
            queryClient.invalidateQueries({ queryKey: ['fee', feeId] });
        },
    });
};
