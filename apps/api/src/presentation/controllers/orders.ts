import { Hono } from 'hono';
import { z } from 'zod';
import { zValidator } from '@hono/zod-validator';

import { InMemoryOrderRepository } from '../../infrastructure/repositories/order-repository';
import { UepaPayGateway } from '../../infrastructure/gateways/uepapay-gateway';
import { CreateOrderUseCase } from '../../application/use-cases/create-order';
import { SubmitOrderUseCase } from '../../application/use-cases/submit-order';
import { ProcessPaymentUseCase } from '../../application/use-cases/process-payment';

// Composition Root
const orderRepo = new InMemoryOrderRepository();
const paymentGateway = new UepaPayGateway('dummy_key');
const createOrderUC = new CreateOrderUseCase(orderRepo);
const submitOrderUC = new SubmitOrderUseCase(orderRepo);
const processPaymentUC = new ProcessPaymentUseCase(orderRepo, paymentGateway);

const orders = new Hono();

// POST /orders
orders.post(
    '/',
    zValidator('json', z.object({
        amount: z.number().int().positive(),
        customerId: z.string(),
        description: z.string()
    })),
    async (c) => {
        const data = c.req.valid('json');
        try {
            const order = await createOrderUC.execute(data);
            const response = {
                ...order,
                createdAt: order.createdAt.toISOString(),
                updatedAt: order.updatedAt.toISOString()
            };
            return c.json(response, 201);
        } catch (e: any) {
            return c.json({ error: e.message }, 400);
        }
    }
);

// POST /orders/:id/submit
orders.post(
    '/:id/submit',
    async (c) => {
        const id = c.req.param('id');
        try {
            await submitOrderUC.execute(id);
            return c.json({ status: 'ok' }, 200);
        } catch (e: any) {
            if (e.message.includes('Invalid transition')) return c.json({ error: e.message }, 409);
            return c.json({ error: e.message }, 400);
        }
    }
);

// POST /orders/:id/pay
orders.post(
    '/:id/pay',
    zValidator('json', z.object({ token: z.string() })),
    async (c) => {
        const id = c.req.param('id');
        const { token } = c.req.valid('json');
        try {
            await processPaymentUC.execute(id, token);
            return c.json({ status: 'paid' }, 200);
        } catch (e: any) {
            if (e.message.includes('Invalid transition')) return c.json({ error: e.message }, 409);
            return c.json({ error: e.message }, 400);
        }
    }
);

// GET /orders/:id
orders.get(
    '/:id',
    async (c) => {
        const id = c.req.param('id');
        const order = await orderRepo.findById(id);
        if (!order) return c.json({ error: 'Not found' }, 404);

        const response = {
            ...order,
            createdAt: order.createdAt.toISOString(),
            updatedAt: order.updatedAt.toISOString()
        };
        return c.json(response, 200);
    }
);

export default orders;
