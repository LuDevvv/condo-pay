import { Hono } from 'hono';
import { z } from 'zod';
import { zValidator } from '@hono/zod-validator';
import { DbClient } from '@condo/db';
import { DrizzleQuotaRepository } from '../../infrastructure/repositories/quota-repository';
import { DrizzleApartmentRepository } from '../../infrastructure/repositories/apartment-repository';
import { DrizzlePaymentRepository } from '../../infrastructure/repositories/payment-repository';
import { UepaPayGateway } from '../../infrastructure/gateways/uepapay-gateway';
import { ResendEmailService } from '../../infrastructure/services/resend-email-service';
import { RegisterQuotaUseCase } from '../../application/use-cases/register-quota';
import { PayQuotaUseCase } from '../../application/use-cases/pay-quota';
import { createEmailClient } from '@condo/transactional';

const quotas = new Hono<{ Variables: { db: DbClient } }>();

const RegisterQuotaSchema = z.object({
    apartmentId: z.string(),
    month: z.string().regex(/^\d{4}-\d{2}$/), // YYYY-MM
    amount: z.number().int().positive(),
    dueDate: z.string().datetime(),
});

const PayQuotaSchema = z.object({
    token: z.string(),
    method: z.enum(['card', 'transfer', 'cash']).default('card'),
});

quotas.get('/apartment/:id', async (c) => {
    const db = c.get('db');
    const repo = new DrizzleQuotaRepository(db);
    const list = await repo.findByApartmentId(c.req.param('id'));
    return c.json(list);
});

quotas.post(
    '/',
    zValidator('json', RegisterQuotaSchema),
    async (c) => {
        const db = c.get('db');
        const data = c.req.valid('json');

        const uc = new RegisterQuotaUseCase(
            new DrizzleQuotaRepository(db),
            new DrizzleApartmentRepository(db)
        );

        try {
            const quota = await uc.execute({
                ...data,
                dueDate: new Date(data.dueDate)
            });
            return c.json(quota, 201);
        } catch (e: any) {
            return c.json({ error: e.message }, 400);
        }
    }
);

quotas.post(
    '/:id/pay',
    zValidator('json', PayQuotaSchema),
    async (c) => {
        const db = c.get('db');
        const id = c.req.param('id');
        const data = c.req.valid('json');

        const uc = new PayQuotaUseCase(
            new DrizzleQuotaRepository(db),
            new DrizzleApartmentRepository(db),
            new DrizzlePaymentRepository(db),
            new UepaPayGateway('dummy_key'),
            new ResendEmailService(createEmailClient('dummy_resend_key'), 'admin@condo.com')
        );

        try {
            const payment = await uc.execute(id, data);
            return c.json(payment, 200);
        } catch (e: any) {
            return c.json({ error: e.message }, 400);
        }
    }
);

export default quotas;
