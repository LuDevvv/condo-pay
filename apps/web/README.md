# CondoPay Frontend - Admin Dashboard

**Production-ready admin interface** for condominium fee management.

## 🏗️ Architecture

This dashboard follows **Clean Architecture principles** mirroring the backend structure:

```
apps/web/src/
├── app/                      # Next.js App Router pages
│   ├── dashboard/           # Admin dashboard
│   └── orders/              # Legacy payment pages
│
├── domain/                  # Business entities (types)
│   ├── apartment.ts
│   ├── fee.ts
│   └── payment.ts
│
├── services/                # API clients (infrastructure)
│   ├── apartments.api.ts
│   └── fees.api.ts
│
├── hooks/                   # React Query hooks (application)
│   ├── useApartments.ts
│   └── useFees.ts
│
├── components/              # UI Components (presentation)
│   ├── FeeStatusBadge.tsx  # State-driven indicators
│   ├── FeeActions.tsx       # State-driven actions
│   ├── FeesTable.tsx        # Data presentation
│   ├── DashboardSummary.tsx # Metrics
│   └── GenerateFeesModal.tsx # Fee generation
│
└── lib/                     # Shared utilities
    └── api-client.ts        # Axios instance + auth
```

## 🎯 Design Principles

### 1. State-Driven UI
The UI **reacts to the Fee state** (pending, paid, overdue). Components only show actions that are valid for each state.

**Example**:
- `pending` → Show "Send Link" + "Simulate Payment"
- `paid` → Show "View Receipt"
- `overdue` → Show "Send Reminder"

### 2. No Business Logic in Components
All business rules remain in the backend. The frontend:
- ✅ Calls API endpoints
- ✅ Displays state
- ✅ Handles user interactions
- ❌ Does NOT decide what transitions are valid

### 3. Separation of Concerns
- **Domain**: Pure TypeScript types
- **Services**: HTTP communication
- **Hooks**: State management (React Query)
- **Components**: Presentation only

### 4. Error Handling
The dashboard handles errors gracefully:
- `409 Conflict` → "Invalid state transition"
- `401 Unauthorized` → "Invalid admin credentials"
- Network errors → User-friendly messages

## 🚀 Features

### Dashboard (Main View)
- **Collection Metrics**:
  - Total apartments
  - Total fees
  - Total collected
  - Collection rate %
  
- **Fees Table**:
  - Sortable by month/apartment
  - State-driven badges
  - Context-aware actions

### Fee Generation
- **Single Fee**: Generate for one apartment
- **Bulk Generation**: Generate for all apartments
- **Duplicate Prevention**: Backend validates

### Admin Authentication
- Simple Bearer token auth
- Stored in localStorage
- Auto-applied to protected routes

## 📡 API Integration

The dashboard consumes these backend endpoints:

```typescript
GET  /apartments          // List all apartments
GET  /fees/apartment/:id  // Fees for specific apartment
POST /fees/generate       // Generate single fee (admin)
POST /fees/generate-bulk  // Generate fees for all (admin)
POST /fees/:id/pay        // Process payment
POST /fees/:id/voucher    // Upload payment proof
```

## 🎨 Component Showcase

### FeeStatusBadge
State-driven visual indicator:
```tsx
<FeeStatusBadge status="pending" />
// → Yellow badge: "Pendiente"

<FeeStatusBadge status="paid" />
// → Green badge: "Pagado"
```

### FeeActions
Conditional actions based on state:
```tsx
<FeeActions fee={fee} />
// Renders different buttons depending on fee.status
```

### FeesTable
Complete table with:
- Apartment info
- Month (formatted)
- Amount (USD)
- Due date
- Status badge
- Actions column

### DashboardSummary
Metrics cards showing:
- Total to collect
- Already collected
- Pending
- Collection rate

## 🛠️ Development

```bash
# Install dependencies
pnpm install

# Run dev server
cd apps/web
pnpm dev

# Open dashboard
http://localhost:3000/dashboard
```

## 🔐 Admin Login

When accessing `/dashboard`, you'll be prompted for an **Admin Secret Key**.

This should match the `ADMIN_SECRET_KEY` set in the API environment.

**Example**:
```
Admin Secret Key: test-secret-123
```

The token is stored in `localStorage` and auto-applied to requests.

## 📊 State Management

We use **React Query** for:
- Server state caching
- Automatic refetching
- Optimistic updates
- Cache invalidation

**Example**:
```typescript
const { data: apartments } = useApartments();
const generateMutation = useGenerateBulkFees();

await generateMutation.mutateAsync(dto);
// → Invalidates ['fees'] cache
// → Dashboard auto-refreshes
```

## 🎯 UX Decisions

### 1. Loading States
Every action shows a loading indicator:
```tsx
<button disabled={mutation.isPending}>
  {mutation.isPending ? 'Procesando...' : 'Generar'}
</button>
```

### 2. Error Feedback
Errors are displayed inline:
```tsx
{error && (
  <div className="text-red-600">{error}</div>
)}
```

### 3. Success Confirmation
Modal closes automatically after success:
```tsx
setSuccess('✅ Cuotas generadas');
setTimeout(() => onClose(), 2000);
```

### 4. Responsive Design
- Mobile: Stacked cards
- Tablet: 2-column grid
- Desktop: Full 6-column metrics

## 🔄 Data Flow

```
User Action
    ↓
Component Event Handler
    ↓
React Query Mutation
    ↓
API Service (axios)
    ↓
Backend Endpoint
    ↓
Response (success/error)
    ↓
Cache Invalidation
    ↓
UI Re-renders
```

## 📈 Scalability

### Component Reusability
All components accept props and can be reused:
```tsx
<FeesTable fees={filteredFees} />
<FeesTable fees={apartmentFees} />
```

### Type Safety
Full TypeScript coverage:
- No `any` types
- Domain types match backend
- Compile-time safety

### Performance
- React Query caching reduces API calls
- useMemo for expensive computations
- Lazy loading for modals

## 🚧 Future Enhancements

- [ ] Apartment management UI
- [ ] Fee editing before generation
- [ ] Email preview before sending
- [ ] Voucher image viewer
- [ ] Export to CSV
- [ ] Filters by status/month
- [ ] Search by apartment

## 📝 Notes

- The dashboard is **read-heavy** (lots of GET requests)
- Mutations trigger cache invalidation for instant UI updates
- State badges use semantic colors (green = paid, yellow = pending, red = overdue)
- All dates are formatted in Spanish locale

---

**Status**: ✅ Core Dashboard Complete  
**Quality**: 🏆 Production-Ready  
**Next**: 🎨 UI Polish & Advanced Features
