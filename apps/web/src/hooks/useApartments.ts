'use client';

import { useQuery } from '@tanstack/react-query';
import { ApartmentsApi } from '../services/apartments.api';

export const useApartments = () => {
    return useQuery({
        queryKey: ['apartments'],
        queryFn: () => ApartmentsApi.getAll(),
    });
};

export const useApartment = (id: string) => {
    return useQuery({
        queryKey: ['apartment', id],
        queryFn: () => ApartmentsApi.getById(id),
        enabled: !!id,
    });
};
