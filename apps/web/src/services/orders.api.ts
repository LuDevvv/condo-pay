import { apiClient } from '../lib/api-client';
import { CreateOrderDTO, Order, OrderSchema } from '../domain/order';

export const OrdersApi = {
    create: async (data: CreateOrderDTO): Promise<Order> => {
        const response = await apiClient.post('/orders', data);
        return OrderSchema.parse(response.data);
    },

    getById: async (id: string): Promise<Order> => {
        const response = await apiClient.get(`/orders/${id}`);
        return OrderSchema.parse(response.data);
    },

    submit: async (id: string): Promise<void> => {
        await apiClient.post(`/orders/${id}/submit`);
    },

    pay: async (id: string, token: string): Promise<void> => {
        await apiClient.post(`/orders/${id}/pay`, { token });
    },
};
