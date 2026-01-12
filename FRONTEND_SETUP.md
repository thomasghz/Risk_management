# Frontend Setup Guide

## Quick Start

1. **Install Dependencies**
   ```bash
   npm install
   ```

2. **Configure Environment**
   Create `.env.local`:
   ```
   NEXT_PUBLIC_API_URL=http://localhost:8000
   ```

3. **Run Development Server**
   ```bash
   npm run dev
   ```

4. **Access Application**
   Open http://localhost:3000

## Backend Integration Notes

### Required Backend Endpoints

The frontend expects the following backend API endpoints:

1. **Authentication**
   - `POST /api/auth/login` - Returns `{ access_token, token_type, user }`
   - `GET /api/auth/me` - Returns user with `roles` array

2. **Admin Endpoints**
   - `GET /api/admin/entities` - List entities
   - `GET /api/admin/users` - List users

3. **Risk Register Endpoints**
   - `GET /api/risk-registers` - List risk registers
   - `GET /api/risk-registers/{id}` - Get risk register details

4. **Workflow Endpoints**
   - `POST /api/workflow/actions` - Create workflow action
   - `GET /api/workflow/risk-registers/{id}/history` - Get workflow history

### Important: User Roles in API Response

The `/api/auth/me` endpoint **must** return the user's roles in the response:

```json
{
  "id": 1,
  "username": "user1",
  "email": "user@example.com",
  "full_name": "User Name",
  "entity_id": 1,
  "is_active": true,
  "roles": ["RISK_CHAMPION"]  // <-- This is required
}
```

If roles are not included, the dashboard will default to `RISK_CHAMPION` role.

### Recommended Backend Updates

To fully support the frontend, consider adding these endpoints:

1. **Dashboard Summary Endpoint**
   ```
   GET /api/dashboard/summary?role={role}
   ```
   Returns aggregated dashboard data based on user role.

2. **Heat Map Data Endpoint**
   ```
   GET /api/dashboard/heatmap?entity_id={entity_id}
   ```
   Returns heat map cell data.

3. **Top Risks Endpoint**
   ```
   GET /api/dashboard/top-risks?limit={limit}
   ```
   Returns ranked list of top risks.

4. **Risk in Motion Endpoint**
   ```
   GET /api/dashboard/risk-in-motion
   ```
   Returns risk exceptions and anomalies.

## Project Structure

```
src/
├── app/                    # Next.js App Router pages
│   ├── dashboard/         # Role-based dashboard
│   ├── login/             # Login page
│   └── layout.tsx         # Root layout
├── components/            # React components
│   ├── charts/           # Reusable chart components
│   ├── cards/            # Card components
│   ├── tables/           # Table components
│   ├── layout/           # Layout components
│   ├── modals/           # Modal components
│   └── dashboard/         # Role-specific dashboards
├── services/             # API client
├── hooks/                # React hooks
├── types/                # TypeScript types
└── utils/                # Utility functions
```

## Key Features

✅ **Role-Based Dashboards** - 7 different dashboards for different user roles
✅ **Centralized API Client** - All API calls go through a single client
✅ **JWT Authentication** - Automatic token management
✅ **401 Handling** - Automatic redirect to login on unauthorized
✅ **Reusable Components** - Charts, cards, tables, modals
✅ **Type Safety** - Full TypeScript support
✅ **Responsive Design** - Mobile-friendly layouts
✅ **Large Dataset Support** - Optimized for performance

## Development

### Build for Production
```bash
npm run build
npm start
```

### Linting
```bash
npm run lint
```

## Troubleshooting

### Dashboard shows "No dashboard available"
- Check that the user's roles are returned in `/api/auth/me`
- Verify the role matches one of the supported roles

### API calls failing with 401
- Check that JWT token is being stored in localStorage
- Verify token is being sent in Authorization header
- Check backend CORS settings

### Charts not rendering
- Ensure Recharts is installed: `npm install recharts`
- Check browser console for errors
- Verify data format matches expected structure
