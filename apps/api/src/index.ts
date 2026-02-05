import { Hono } from 'hono';
import { cors } from 'hono/cors';
import { logger } from 'hono/logger';
import { createDbClient, DbClient } from '@condo/db';
import apartments from './presentation/controllers/apartments';
import quotas from './presentation/controllers/quotas';
import fees from './presentation/controllers/fees';

type Bindings = {
  BUCKET: R2Bucket;
  DATABASE_URL: string;
  ADMIN_SECRET_KEY: string;
  RESEND_API_KEY?: string;
  ADMIN_EMAIL?: string;
}

const app = new Hono<{ Bindings: Bindings, Variables: { db: DbClient } }>();

import { createLocalDbClient } from './db-factory';

// Middleware
app.use('*', async (c, next) => {
  // Skip health check to avoid db connection overhead
  if (c.req.path === '/health') {
    return next();
  }

  try {
    const dbUrl = c.env.DATABASE_URL;
    if (!dbUrl) throw new Error('DATABASE_URL is missing');

    const db = createLocalDbClient(dbUrl);
    c.set('db', db);
    await next();
  } catch (e: any) {
    console.error('❌ DB Connection Error:', e);
    return c.json({ error: 'Database connection failed', details: e.message }, 500);
  }
});

app.use('*', logger());
app.use('*', cors());

// Health Check
app.get('/health', (c) => {
  return c.json({
    status: 'ok',
    timestamp: new Date().toISOString()
  });
});

app.route('/apartments', apartments);
app.route('/quotas', quotas);
app.route('/fees', fees);

// Admin Route Placeholder
app.get('/api/admin/dashboard', (c) => {
  const auth = c.req.header('Authorization');
  if (auth !== `Bearer ${c.env.ADMIN_SECRET_KEY}`) {
    return c.json({ error: 'Unauthorized' }, 401);
  }
  return c.json({ message: 'Welcome Admin' });
});

// Documentation Spec (Manual OpenAPI)
const openApiSpec = {
  "openapi": "3.0.0",
  "info": {
    "version": "1.0.0",
    "title": "CondoPay API",
    "description": "API documentation for CondoPay"
  },
  "paths": {
    "/apartments": {
      "get": {
        "summary": "List All Apartments",
        "responses": { "200": { "description": "Array of apartments" } }
      },
      "post": {
        "summary": "Create/Update Apartment",
        "security": [{ "BearerAuth": [] }],
        "requestBody": {
          "content": {
            "application/json": {
              "schema": {
                "type": "object",
                "properties": {
                  "id": { "type": "string" },
                  "number": { "type": "string" },
                  "block": { "type": "string" },
                  "residentName": { "type": "string" },
                  "residentEmail": { "type": "string", "format": "email" }
                },
                "required": ["id", "number"]
              }
            }
          }
        },
        "responses": { "201": { "description": "Created" } }
      }
    },
    "/apartments/{id}": {
      "get": {
        "summary": "Get Apartment Details",
        "parameters": [
          { "name": "id", "in": "path", "required": true, "schema": { "type": "string" } }
        ],
        "responses": { "200": { "description": "Apartment details" } }
      }
    },
    "/fees/apartment/{id}": {
      "get": {
        "summary": "List Fees for Apartment",
        "parameters": [
          { "name": "id", "in": "path", "required": true, "schema": { "type": "string" } }
        ],
        "responses": { "200": { "description": "Array of monthly fees" } }
      }
    },
    "/fees/generate": {
      "post": {
        "summary": "Generate Single Monthly Fee (Admin)",
        "security": [{ "BearerAuth": [] }],
        "requestBody": {
          "content": {
            "application/json": {
              "schema": {
                "type": "object",
                "properties": {
                  "apartmentId": { "type": "string" },
                  "month": { "type": "string", "pattern": "^\\\\d{4}-\\\\d{2}$" },
                  "amount": { "type": "integer", "minimum": 1 },
                  "dueDate": { "type": "string", "format": "date-time" }
                },
                "required": ["apartmentId", "month", "amount", "dueDate"]
              }
            }
          }
        },
        "responses": { "201": { "description": "Fee created" } }
      }
    },
    "/fees/generate-bulk": {
      "post": {
        "summary": "Generate Fees for All Apartments (Admin)",
        "security": [{ "BearerAuth": [] }],
        "requestBody": {
          "content": {
            "application/json": {
              "schema": {
                "type": "object",
                "properties": {
                  "month": { "type": "string", "pattern": "^\\\\d{4}-\\\\d{2}$" },
                  "amount": { "type": "integer", "minimum": 1 },
                  "dueDate": { "type": "string", "format": "date-time" }
                },
                "required": ["month", "amount", "dueDate"]
              }
            }
          }
        },
        "responses": { "201": { "description": "Fees generated" } }
      }
    },
    "/fees/{id}/pay": {
      "post": {
        "summary": "Pay a Fee",
        "parameters": [
          { "name": "id", "in": "path", "required": true, "schema": { "type": "string" } }
        ],
        "requestBody": {
          "content": {
            "application/json": {
              "schema": {
                "type": "object",
                "properties": {
                  "token": { "type": "string" },
                  "method": { "type": "string", "enum": ["card", "transfer", "cash"] }
                },
                "required": ["token"]
              }
            }
          }
        },
        "responses": { "200": { "description": "Payment successful" } }
      }
    },
    "/fees/{id}/voucher": {
      "post": {
        "summary": "Upload Payment Voucher",
        "parameters": [
          { "name": "id", "in": "path", "required": true, "schema": { "type": "string" } }
        ],
        "requestBody": {
          "content": {
            "multipart/form-data": {
              "schema": {
                "type": "object",
                "properties": {
                  "voucher": { "type": "string", "format": "binary" }
                },
                "required": ["voucher"]
              }
            }
          }
        },
        "responses": { "200": { "description": "Voucher uploaded" } }
      }
    }
  },
  "components": {
    "securitySchemes": {
      "BearerAuth": {
        "type": "http",
        "scheme": "bearer"
      }
    }
  }
};

app.get('/openapi.json', (c) => c.json(openApiSpec));

app.get('/docs', (c) => {
  return c.html(`
    <!doctype html>
    <html>
      <head>
        <title>CondoPay API Reference</title>
        <meta charset="utf-8" />
        <meta name="viewport" content="width=device-width, initial-scale=1" />
        <style>body { margin: 0; }</style>
      </head>
      <body>
        <script id="api-reference" data-url="/openapi.json"></script>
        <script src="https://cdn.jsdelivr.net/npm/@scalar/api-reference"></script>
      </body>
    </html>
  `);
});

export default app;
