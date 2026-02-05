import { Hono } from 'hono';
import { z } from 'zod';
import { zValidator } from '@hono/zod-validator';
import { DbClient } from '@condo/db';
import { DrizzleQuotaRepository } from '../../infrastructure/repositories/quota-repository';
import { DrizzleApartmentRepository } from '../../infrastructure/repositories/apartment-repository';
import { DrizzlePaymentRepository } from '../../infrastructure/repositories/payment-repository';
import { UepaPayGateway } from '../../infrastructure/gateways/uepapay-gateway';
import { ResendEmailService } from '../../infrastructure/services/resend-email-service';
import { R2StorageService } from '../../infrastructure/services/r2-storage-service';
import { GenerateMonthlyFeeUseCase } from '../../application/use-cases/generate-monthly-fee';
import { GenerateFeesForAllApartmentsUseCase } from '../../application/use-cases/generate-fees-bulk';
import { PayQuotaUseCase } from '../../application/use-cases/pay-quota';
import { UploadVoucherUseCase } from '../../application/use-cases/upload-voucher';
import { createEmailClient } from '@condo/transactional';

type Bindings = {
    BUCKET: R2Bucket;
    DATABASE_URL: string;
    ADMIN_SECRET_KEY: string;
    RESEND_API_KEY?: string;
    ADMIN_EMAIL?: string;
};

const fees = new Hono<{ Bindings: Bindings, Variables: { db: DbClient } }>();

// Schemas
const GenerateSingleFeeSchema = z.object({
    apartmentId: z.string().min(1),
    month: z.string().regex(/^\d{4}-\d{2}$/),
    amount: z.number().int().positive(),
    dueDate: z.string().datetime(),
});

const GenerateBulkFeesSchema = z.object({
    month: z.string().regex(/^\d{4}-\d{2}$/),
    amount: z.number().int().positive(),
    dueDate: z.string().datetime(),
});

const PayFeeSchema = z.object({
    token: z.string(),
    method: z.enum(['card', 'transfer', 'cash']).default('card'),
});

// Admin middleware
const adminAuth = async (c: any, next: any) => {
    const auth = c.req.header('Authorization');
    if (auth !== `Bearer ${c.env.ADMIN_SECRET_KEY}`) {
        return c.json({ error: 'Unauthorized' }, 401);
    }
    await next();
};

// GET /fees/apartment/:id - List all fees for an apartment
fees.get('/apartment/:id', async (c) => {
    const db = c.get('db');
    const repo = new DrizzleQuotaRepository(db);
    const list = await repo.findByApartmentId(c.req.param('id'));
    return c.json(list);
});

// GET /fees/:id - Get specific fee details
fees.get('/:id', async (c) => {
    const db = c.get('db');
    const repo = new DrizzleQuotaRepository(db);
    const fee = await repo.findById(c.req.param('id'));
    if (!fee) return c.json({ error: 'Fee not found' }, 404);
    return c.json(fee);
});

// POST /fees/generate - Generate single fee (ADMIN ONLY)
fees.post(
    '/generate',
    adminAuth,
    zValidator('json', GenerateSingleFeeSchema),
    async (c) => {
        const db = c.get('db');
        const data = c.req.valid('json');

        const uc = new GenerateMonthlyFeeUseCase(
            new DrizzleQuotaRepository(db),
            new DrizzleApartmentRepository(db)
        );

        try {
            const fee = await uc.execute({
                ...data,
                dueDate: new Date(data.dueDate)
            });
            return c.json(fee, 201);
        } catch (e: any) {
            return c.json({ error: e.message }, 400);
        }
    }
);

// POST /fees/generate-bulk - Generate fees for all apartments (ADMIN ONLY)
fees.post(
    '/generate-bulk',
    adminAuth,
    zValidator('json', GenerateBulkFeesSchema),
    async (c) => {
        const db = c.get('db');
        const data = c.req.valid('json');

        const uc = new GenerateFeesForAllApartmentsUseCase(
            new DrizzleQuotaRepository(db),
            new DrizzleApartmentRepository(db)
        );

        try {
            const result = await uc.execute({
                ...data,
                dueDate: new Date(data.dueDate)
            });
            return c.json(result, 201);
        } catch (e: any) {
            return c.json({ error: e.message }, 400);
        }
    }
);

// POST /fees/:id/pay - Pay a fee
fees.post(
    '/:id/pay',
    zValidator('json', PayFeeSchema),
    async (c) => {
        const db = c.get('db');
        const id = c.req.param('id');
        const data = c.req.valid('json');

        const resendKey = c.env.RESEND_API_KEY || 'dummy_key';
        const adminEmail = c.env.ADMIN_EMAIL || 'admin@condo.com';

        const uc = new PayQuotaUseCase(
            new DrizzleQuotaRepository(db),
            new DrizzleApartmentRepository(db),
            new DrizzlePaymentRepository(db),
            new UepaPayGateway('dummy_uepapay_key'), // TODO: Real key from env
            new ResendEmailService(createEmailClient(resendKey), adminEmail)
        );

        try {
            const payment = await uc.execute(id, data);
            return c.json(payment, 200);
        } catch (e: any) {
            return c.json({ error: e.message }, 400);
        }
    }
);

// POST /fees/:id/voucher - Upload payment voucher
fees.post('/:id/voucher', async (c) => {
    const db = c.get('db');
    const feeId = c.req.param('id');

    // Get the payment for this fee
    const paymentRepo = new DrizzlePaymentRepository(db);
    const payments = await paymentRepo.findByQuotaId(feeId);
    if (payments.length === 0) {
        return c.json({ error: 'No payment found for this fee' }, 404);
    }

    const payment = payments[0]; // Get the latest payment

    const formData = await c.req.formData();
    const file = formData.get('voucher') as File;

    if (!file) {
        return c.json({ error: 'No file uploaded' }, 400);
    }

    // Validate file type
    const allowedTypes = ['image/jpeg', 'image/png', 'image/jpg', 'application/pdf'];
    if (!allowedTypes.includes(file.type)) {
        return c.json({ error: 'Invalid file type. Only JPG, PNG, PDF allowed' }, 400);
    }

    // Validate file size (max 5MB)
    if (file.size > 5 * 1024 * 1024) {
        return c.json({ error: 'File too large. Max 5MB' }, 400);
    }

    const fileData = await file.arrayBuffer();

    const uc = new UploadVoucherUseCase(
        paymentRepo,
        new R2StorageService(c.env.BUCKET)
    );

    try {
        await uc.execute(payment.id, {
            data: new Uint8Array(fileData),
            type: file.type
        });
        return c.json({ status: 'ok', message: 'Voucher uploaded successfully' }, 200);
    } catch (e: any) {
        return c.json({ error: e.message }, 400);
    }
});

export default fees;
