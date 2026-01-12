# Risk Management System - Frontend

Government-grade, production-ready frontend for the Risk Management System.

## Technology Stack

- **React** + **TypeScript**
- **Next.js 14** (App Router)
- **TailwindCSS** for styling
- **Recharts** for charts
- **TanStack Query** for data fetching
- **Axios** for API calls

## Project Structure

```
src/
 ├── app/
 │    ├── dashboard/
 │    │    └── page.tsx          # Role-based dashboard page
 │    ├── login/
 │    │    └── page.tsx          # Login page
 │    ├── layout.tsx             # Root layout
 │    ├── providers.tsx           # React Query provider
 │    └── globals.css             # Global styles
 ├── components/
 │    ├── charts/                 # Reusable chart components
 │    │    ├── BarChart.tsx
 │    │    ├── LineChart.tsx
 │    │    ├── DonutChart.tsx
 │    │    └── HeatMap.tsx
 │    ├── cards/                  # Card components
 │    │    ├── StatusCard.tsx
 │    │    └── ProgressCard.tsx
 │    ├── tables/                 # Table components
 │    │    └── DataTable.tsx
 │    ├── layout/                 # Layout components
 │    │    ├── Header.tsx
 │    │    └── DashboardLayout.tsx
 │    ├── modals/                 # Modal components
 │    │    └── CommentModal.tsx
 │    └── dashboard/              # Role-specific dashboards
 │         ├── AdministratorDashboard.tsx
 │         ├── RiskChampionDashboard.tsx
 │         ├── RiskOwnerDashboard.tsx
 │         ├── CoordinatorDashboard.tsx
 │         ├── RMCDashboard.tsx
 │         ├── SeniorManagementDashboard.tsx
 │         └── MINECOFINDashboard.tsx
 ├── services/
 │    └── api.ts                  # Centralized API client
 ├── hooks/
 │    ├── useAuth.ts              # Authentication hook
 │    └── useDashboard.ts          # Dashboard data hooks
 ├── types/
 │    └── index.ts                # TypeScript type definitions
 └── utils/
      └── role.ts                 # Role utility functions
```

## Getting Started

### Prerequisites

- Node.js 18+ and npm/yarn
- Backend API running (default: http://localhost:8000)

### Installation

1. Install dependencies:
```bash
npm install
```

2. Set up environment variables:
Create a `.env.local` file:
```
NEXT_PUBLIC_API_URL=http://localhost:8000
```

3. Run the development server:
```bash
npm run dev
```

4. Open [http://localhost:3000](http://localhost:3000) in your browser.

## Features

### Role-Based Dashboards

The system supports 7 different role-based dashboards:

1. **Administrator Dashboard**
   - System governance and oversight
   - Entities list with status
   - Users per role chart
   - System activity timeline
   - Data completeness indicators

2. **Risk Champion Dashboard**
   - Data entry, correction, and monitoring
   - Status cards (Draft, Returned, Submitted, Approved)
   - Risk register completion progress
   - Residual risk heat map
   - Returned-for-correction list
   - Upcoming reporting deadlines

3. **Risk Owner Dashboard**
   - Risk accountability and treatment decisions
   - Top residual risks table with trends
   - Inherent vs residual risk line chart
   - Treatment decisions donut chart
   - Risk treatment progress bars
   - Return-for-correction action panel

4. **Coordinator Dashboard**
   - Consolidation and quality control
   - Submission status by unit
   - Risk-in-Motion exceptions panel
   - Aggregated residual risk heat map
   - Data quality issues list
   - Consolidation readiness indicator

5. **RMC Dashboard**
   - Strategic risk oversight
   - Entity-wide residual risk heat map
   - Top 10 risks table
   - Critical Risk-in-Motion list
   - Compliance status summary
   - Approve/Return action panel

6. **Top Senior Management Dashboard**
   - Executive-level decisions
   - Overall risk exposure score card
   - Risk exposure trend line
   - Top strategic risks table
   - Incident impact summary
   - Final approval/return panel

7. **MINECOFIN Dashboard**
   - National risk oversight and consolidation
   - National residual risk heat map
   - Top risks per entity table
   - Sector exposure bar chart
   - National Risk-in-Motion exceptions
   - Submission compliance tracker

### Key Features

- **Centralized API Client**: All API calls go through a single API client with JWT authentication
- **Automatic 401 Handling**: Unauthorized requests automatically redirect to login
- **Reusable Components**: Charts, cards, tables, and modals are fully reusable
- **Type Safety**: Full TypeScript support with types matching backend schemas
- **Responsive Design**: All components are responsive and mobile-friendly
- **Large Dataset Support**: Optimized for handling large datasets efficiently

## API Integration

The frontend assumes the following backend API endpoints exist:

- `POST /api/auth/login` - User authentication
- `GET /api/auth/me` - Get current user
- `GET /api/admin/entities` - List entities
- `GET /api/admin/users` - List users
- `GET /api/risk-registers` - List risk registers
- `GET /api/risk-registers/{id}` - Get risk register
- `POST /api/workflow/actions` - Create workflow action
- `GET /api/workflow/risk-registers/{id}/history` - Get workflow history

## Development

### Building for Production

```bash
npm run build
npm start
```

### Linting

```bash
npm run lint
```

## Notes

- The dashboard automatically detects the user's role and renders the appropriate dashboard
- All API calls require authentication (JWT token)
- Comments are mandatory for return-for-correction actions
- The system supports drill-down navigation (ready for implementation)
- All charts are responsive and support large datasets

## Environment Variables

- `NEXT_PUBLIC_API_URL`: Backend API URL (default: http://localhost:8000)
