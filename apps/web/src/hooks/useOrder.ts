'use client';

import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { OrdersApi } from '../services/orders.api';
import { CreateOrderDTO } from '../domain/order';

export const useOrder = (id: string) => {
    return useQuery({
        queryKey: ['order', id],
        queryFn: () => OrdersApi.getById(id),
        retry: false, // Fail fast on 404
    });
};

export const useCreateOrder = () => {
    const queryClient = useQueryClient();
    return useMutation({
        mutationFn: (data: CreateOrderDTO) => OrdersApi.create(data),
        onSuccess: (newOrder) => {
            queryClient.setQueryData(['order', newOrder.id], newOrder);
        },
    });
};

export const useSubmitOrder = () => {
    const queryClient = useQueryClient();
    return useMutation({
        mutationFn: (id: string) => OrdersApi.submit(id),
        onSuccess: (_, id) => {
            queryClient.invalidateQueries({ queryKey: ['order', id] });
        },
    });
};

export const usePayOrder = () => {
    const queryClient = useQueryClient();
    return useMutation({
        mutationFn: ({ id, token }: { id: string; token: string }) =>
            OrdersApi.pay(id, token),
        onSuccess: (_, { id }) => {
            queryClient.invalidateQueries({ queryKey: ['order', id] });
        },
    });
};
