import { pgTable, uuid, varchar, timestamp, integer, pgEnum, char, date } from 'drizzle-orm/pg-core';

export const paymentStatusEnum = pgEnum('payment_status', ['pending', 'paid', 'overdue', 'cancelled']);
export const paymentMethodEnum = pgEnum('payment_method', ['card', 'transfer', 'cash']);

export const apartments = pgTable('apartments', {
    id: char('id', { length: 10 }).primaryKey(), // e.g. 'Apt-101'
    block: varchar('block', { length: 10 }),
    number: varchar('number', { length: 10 }).notNull(),
    residentName: varchar('resident_name', { length: 255 }),
    residentEmail: varchar('resident_email', { length: 255 }),
    createdAt: timestamp('created_at').defaultNow(),
});

export const quotas = pgTable('quotas', {
    id: uuid('id').defaultRandom().primaryKey(),
    apartmentId: char('apartment_id', { length: 10 }).references(() => apartments.id),
    month: date('month').notNull(),
    amount: integer('amount').notNull(), // Cents
    status: paymentStatusEnum('status').default('pending'),
    dueDate: timestamp('due_date').notNull(),
    createdAt: timestamp('created_at').defaultNow(),
});

export const payments = pgTable('payments', {
    id: uuid('id').defaultRandom().primaryKey(),
    quotaId: uuid('quota_id').references(() => quotas.id),
    amount: integer('amount').notNull(), // Cents
    method: paymentMethodEnum('method').notNull(),
    externalTransactionId: varchar('external_transaction_id', { length: 255 }),
    voucherUrl: varchar('voucher_url'),
    voucherUploadedAt: timestamp('voucher_uploaded_at'),
    confirmedAt: timestamp('confirmed_at'),
    createdAt: timestamp('created_at').defaultNow(),
});
