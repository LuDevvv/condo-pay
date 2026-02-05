import { z } from 'zod';

// Shared type definition mirroring the backend entity
// Ideally this comes from @condo/shared, but for frontend-specific validation we might extend it
// We will use Zod to validate API responses strictly.

export const OrderStatusEnum = z.enum(['draft', 'pending_payment', 'paid', 'cancelled', 'refunded']);
export type OrderStatus = z.infer<typeof OrderStatusEnum>;

export const OrderSchema = z.object({
    id: z.string(),
    amount: z.number(),
    status: OrderStatusEnum,
    description: z.string(),
    updatedAt: z.string(),
    createdAt: z.string(),
});

export type Order = z.infer<typeof OrderSchema>;

export const CreateOrderSchema = z.object({
    amount: z.number().positive(),
    customerId: z.string(),
    description: z.string(),
});

export type CreateOrderDTO = z.infer<typeof CreateOrderSchema>;
