# CondoPay API

**Production-ready backend** for condominium fee management built with Clean Architecture principles.

## 🏗️ Architecture

```
apps/api/src/
├── domain/                    # Business rules & entities
│   ├── entities/             # Core business objects (Apartment, Quota, Payment)
│   ├── interfaces/           # Port definitions (repositories, gateways, services)
│   └── workflows/            # State machines (Quota workflow: pending → paid → overdue)
│
├── application/              # Use cases (orchestration layer)
│   └── use-cases/           # Business operations
│       ├── generate-monthly-fee.ts
│       ├── generate-fees-bulk.ts
│       ├── pay-quota.ts
│       └── upload-voucher.ts
│
├── infrastructure/           # External integrations
│   ├── repositories/        # Drizzle ORM implementations
│   ├── gateways/            # UepaPay payment gateway
│   ├── services/            # Email (Resend), Storage (R2)
│   └── storage/
│
└── presentation/             # HTTP layer
    └── controllers/         # Route handlers (apartments, fees)
```

## 🎯 Core Concepts

### Domain Language
- **Apartment**: Unidad residencial con datos de contacto
- **MonthlyFee (Quota)**: Cuota mensual de mantenimiento
- **Payment**: Transacción de pago (tarjeta, transferencia, efectivo)
- **PaymentVoucher**: Comprobante de pago subido por el residente

### Workflow Engine
El sistema utiliza una máquina de estados para validar transiciones:

```
pending → paid       (pago exitoso)
pending → overdue    (fecha vencida)
pending → cancelled  (admin cancela)
overdue → paid       (pago tardío)
```

**Regla de oro**: El Workflow Engine es la única autoridad para validar transiciones.

## 🔐 Security Model

- **Admin**: Protegido con `ADMIN_SECRET_KEY` (Bearer token)
- **Residentes**: Acceso público de lectura, firmado para pago

## 📡 API Endpoints

### Apartments
- `GET /apartments` - Listar todos
- `POST /apartments` - Crear/actualizar (admin)
- `GET /apartments/:id` - Detalles

### Fees (Monthly Fees)
- `GET /fees/apartment/:id` - Listar cuotas por apartamento
- `GET /fees/:id` - Detalles de una cuota
- `POST /fees/generate` - Generar cuota individual (admin)
- `POST /fees/generate-bulk` - Generar para todos los apartamentos (admin)
- `POST /fees/:id/pay` - Pagar cuota (residente)
- `POST /fees/:id/voucher` - Subir comprobante (residente)

### Documentation
- `GET /docs` - Documentación interactiva (Scalar)
- `GET /openapi.json` - Spec OpenAPI 3.0

## 🛠️ Tech Stack

- **Runtime**: Cloudflare Workers
- **Framework**: Hono
- **Database**: Neon (PostgreSQL)
- **ORM**: Drizzle
- **Storage**: Cloudflare R2
- **Email**: Resend
- **Payment Gateway**: UepaPay

## 🚀 Development

```bash
# Install dependencies
pnpm install

# Run local dev server
pnpm dev

# Deploy to Cloudflare
pnpm deploy
```

## 📋 Environment Variables

```env
DATABASE_URL=postgresql://...
ADMIN_SECRET_KEY=your-secret-key
RESEND_API_KEY=re_...
ADMIN_EMAIL=admin@example.com
```

## ✅ Implementation Status

### ✅ Completed
- [x] Clean Architecture structure
- [x] Drizzle repositories (Apartment, Quota, Payment)
- [x] Workflow engine for state validation
- [x] Fee generation (single & bulk)
- [x] Duplicate prevention logic
- [x] Payment processing with UepaPay
- [x] Email notifications (Resend)
- [x] Voucher upload to R2
- [x] OpenAPI documentation
- [x] Admin authentication

### 🔄 Pending (Production)
- [ ] Real UepaPay SDK integration
- [ ] Webhook handling for async payments
- [ ] Cron job for overdue detection
- [ ] Transaction rollback on email failures
- [ ] Signed URLs for R2 private files

## 📝 Notes

- The `/orders` endpoint still exists for backward compatibility but will be deprecated.
- Email failures do NOT rollback payments (eventual consistency).
- All payments are recorded even if gateway fails (for manual reconciliation).
- The system is stateless and scales horizontally on Workers.
