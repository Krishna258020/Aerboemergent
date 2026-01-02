# Vendor Management System - Architecture Documentation

## Overview
This is a comprehensive **Vendor Management Dashboard** for managing trekking vendors, their operations, finances, and customer interactions. The system is built with a clean, modular architecture following industry best practices.

## Tech Stack

### Frontend
- **Framework**: React 19.2.3 with TypeScript
- **Build Tool**: Create React App with CRACO
- **Styling**: Tailwind CSS 3.4
- **UI Components**: Custom components + Radix UI primitives
- **State Management**: React Hooks (useState, useMemo)
- **Router**: React Router DOM 7.11

### Backend
- **Framework**: FastAPI (Python)
- **Database**: MongoDB with Motor (async driver)
- **Environment**: Python 3.11

## Project Structure

```
/app/
├── backend/                    # FastAPI backend server
│   ├── server.py              # Main API endpoints
│   ├── requirements.txt       # Python dependencies
│   └── .env                   # Backend environment variables
│
├── frontend/                   # React frontend application
│   ├── public/                # Static assets
│   ├── src/
│   │   ├── components/        # React components
│   │   │   ├── sections/      # Feature-specific sections
│   │   │   │   ├── ProfileSection.tsx
│   │   │   │   ├── TrekManagementSection.tsx
│   │   │   │   ├── WalletSection.tsx
│   │   │   │   ├── DisputesSection.tsx
│   │   │   │   ├── CancellationsSection.tsx
│   │   │   │   ├── ReviewsSection.tsx
│   │   │   │   ├── CouponsSection.tsx
│   │   │   │   ├── NotificationSection.tsx
│   │   │   │   ├── AuditTrailSection.tsx
│   │   │   │   └── TrekRoutesSection.tsx
│   │   │   │
│   │   │   ├── ui/            # Reusable UI components
│   │   │   │   ├── Card.tsx
│   │   │   │   ├── Badge.tsx
│   │   │   │   ├── Toast.tsx
│   │   │   │   └── [other shadcn components]
│   │   │   │
│   │   │   ├── Header.tsx
│   │   │   ├── VendorsDashboard.tsx
│   │   │   ├── VendorProfile.tsx
│   │   │   ├── VendorTable.tsx
│   │   │   ├── SourceCityAnalytics.tsx
│   │   │   └── icons.tsx
│   │   │
│   │   ├── data/              # Mock data (for current implementation)
│   │   │   ├── mockData.ts
│   │   │   └── cancellationData.ts
│   │   │
│   │   ├── types/             # TypeScript type definitions
│   │   │   └── types.ts
│   │   │
│   │   ├── utils/             # Utility functions
│   │   │   └── utils.ts       # Credibility score calculation, CSV export
│   │   │
│   │   ├── lib/               # Third-party utilities
│   │   │   └── utils.js       # Tailwind merge utilities
│   │   │
│   │   ├── hooks/             # Custom React hooks
│   │   ├── VendorApp.tsx      # Main vendor management app
│   │   ├── App.js             # Application root
│   │   ├── App.css            # Application styles
│   │   ├── index.css          # Global styles + Tailwind
│   │   └── index.js           # Entry point
│   │
│   ├── package.json           # Node dependencies
│   ├── tsconfig.json          # TypeScript configuration
│   ├── tailwind.config.js     # Tailwind CSS configuration
│   ├── craco.config.js        # CRACO configuration
│   └── .env                   # Frontend environment variables
│
└── ARCHITECTURE.md            # This file
```

## Architectural Principles

### 1. **Separation of Concerns**
Each component has a single, well-defined responsibility:
- **Sections**: Handle specific feature domains (Wallet, Disputes, etc.)
- **UI Components**: Provide reusable, styled elements
- **Utilities**: Encapsulate business logic and calculations
- **Types**: Define data contracts across the application

### 2. **Component Organization**

#### Feature-Based Sections
Located in `/src/components/sections/`, these components handle complete features:
- **ProfileSection**: Vendor profile management and document handling
- **WalletSection**: Financial transactions, earnings, withdrawals
- **TrekManagementSection**: Trek batch management with customer details
- **DisputesSection**: Complaint tracking with SLA monitoring
- **CancellationsSection**: Cancellation management and refund tracking

Each section:
- Receives `vendor` object and `onUpdate` callback as props
- Manages its own local state
- Uses shared UI components for consistency
- Implements its own business logic

#### Reusable UI Components
Located in `/src/components/ui/`, these are presentation components:
- **Card**: Content containers with header, title, content divisions
- **Badge**: Status indicators with color coding
- **Toast**: Notification system for user feedback
- Plus additional shadcn/ui components for forms, dialogs, etc.

### 3. **Import Path Management**

All imports use the `@/` alias for clean, absolute imports:
```typescript
// Types
import { Vendor, VendorStatus } from '@/types/types';

// Components
import { Card, CardHeader, CardTitle } from '@/components/ui/Card';
import { ProfileSection } from '@/components/sections/ProfileSection';

// Utilities
import { calculateCredibilityScore } from '@/utils/utils';

// Data
import { vendors } from '@/data/mockData';
```

Configuration in `tsconfig.json`:
```json
{
  "compilerOptions": {
    "baseUrl": ".",
    "paths": {
      "@/*": ["src/*"]
    }
  }
}
```

### 4. **Type Safety**

Complete TypeScript definitions in `/src/types/types.ts`:

```typescript
// Core entities
export interface Vendor { ... }
export interface Trek { ... }
export interface Wallet { ... }
export interface Dispute { ... }

// Enumerations
export enum VendorStatus { Active, Suspended, Banned }
export enum TrekStatus { Ongoing, Completed, Upcoming, Cancelled }
```

All components use these types for props and state, ensuring type safety throughout the application.

### 5. **State Management**

**Lifted State Pattern** used for vendor data:
- `VendorApp.tsx` holds the master `vendors` array
- State passed down to children via props
- Updates flow back up via callback functions
- Automatic credibility score recalculation on updates

```typescript
const [vendors, setVendors] = useState<Vendor[]>(() => 
  initialVendors.map(v => ({
    ...v,
    credibilityScore: calculateCredibilityScore(v)
  }))
);

const handleUpdateVendor = (updatedVendor: Vendor) => {
  setVendors(prev => prev.map(v => 
    v.id === updatedVendor.id 
      ? { ...updatedVendor, credibilityScore: calculateCredibilityScore(updatedVendor) }
      : v
  ));
};
```

### 6. **Business Logic Utilities**

Centralized in `/src/utils/utils.ts`:

#### Credibility Score Algorithm
Multi-factor scoring system with weighted components:
- **Rating (40%)**: Customer satisfaction scores
- **Revenue (30%)**: Financial performance tiers
- **Cancellations (10%)**: Operational reliability
- **Disputes (20%)**: Customer service quality

#### CSV Export
Generic function for exporting data tables:
```typescript
export const downloadCSV = (data: any[], filename: string) => {
  // Handles data serialization and browser download
};
```

### 7. **Data Flow**

```
User Action
    ↓
Component Event Handler
    ↓
Parent Component Callback (onUpdate)
    ↓
State Update in VendorApp
    ↓
Credibility Score Recalculation
    ↓
React Re-render
    ↓
Updated UI
```

## Key Features

### Dashboard View
- **Summary Cards**: Total revenue, treks managed, quality score, vendor count
- **Status Distribution**: Active, suspended, banned vendors
- **Risk Alerts**: Automatic flagging of vendors requiring attention
- **Advanced Filters**: Search, business entity, credibility score, location, premium tier
- **Bulk Actions**: Suspend, ban, or reactivate multiple vendors

### Vendor Profile (Multi-tab Interface)

1. **Profile**: Personal/company details, documents, login history, admin actions
2. **Trek Routes**: Analytics per destination with revenue and rating metrics
3. **Trek Management**: Batch listings with customer manifests
4. **Cancellations**: Breakdown by reason with refund tracking
5. **Disputes**: SLA-tracked complaint management
6. **Wallet**: Financial dashboard with transaction history
7. **Support Tickets**: General help requests
8. **Coupons**: Discount code management and approval
9. **Notifications**: System alert history
10. **Audit Trail**: Complete action log with change tracking

### Analytics
- **Source City Analytics**: Trek performance by origin-destination pairs
- **Vendor Performance**: Route-wise revenue and rating analysis
- **Credibility Scoring**: Real-time score calculation and breakdown

## Environment Configuration

### Frontend (.env)
```bash
REACT_APP_BACKEND_URL=<backend_url>
```

### Backend (.env)
```bash
MONGO_URL=<mongodb_connection_string>
DB_NAME=<database_name>
CORS_ORIGINS=*
```

## Services

Managed via Supervisor:
```bash
# Restart services
sudo supervisorctl restart frontend
sudo supervisorctl restart backend
sudo supervisorctl restart all

# Check status
sudo supervisorctl status
```

- **Frontend**: Runs on port 3000 (dev server)
- **Backend**: Runs on port 8001
- **MongoDB**: Runs on port 27017

## Current Implementation Status

✅ **Completed**:
- Full TypeScript migration
- Component architecture with proper separation of concerns
- Correct import paths using @ alias
- Type-safe props and state management
- Mock data integration
- UI/UX with Tailwind CSS
- All 10 vendor profile sections
- Dashboard with filtering and search
- Analytics views

⏳ **Future Enhancements** (for full-stack):
- Backend API integration (replace mock data)
- MongoDB schema and collections
- Authentication and authorization
- Real-time updates via WebSockets
- File upload for documents
- Email/SMS notifications
- Advanced reporting and exports

## Development Guidelines

### Adding a New Section
1. Create component in `/src/components/sections/`
2. Define TypeScript interfaces for props
3. Import types from `@/types/types`
4. Use shared UI components from `@/components/ui/`
5. Add to VendorProfile tabs array
6. Update types if needed

### Styling Standards
- Use Tailwind CSS utility classes
- Follow color scheme:
  - Success/Good: `emerald` (green)
  - Warning/Average: `amber` (orange)
  - Danger/Bad: `rose` (red)
  - Primary: `indigo` (blue)
- Consistent spacing: px-6, py-5 for cards
- Rounded corners: rounded-xl for cards

### Code Quality
- ESLint enabled with React hooks rules
- TypeScript strict mode disabled for flexibility
- All new components should be functional with hooks
- Use useMemo/useCallback for performance optimization

## Testing

Currently using mock data for UI testing. To test:
1. Navigate to the app in browser
2. All vendor data loads from `/src/data/mockData.ts`
3. UI interactions work without backend
4. State changes reflect immediately

## Migration from Vite to CRA

Successfully migrated from:
- Vite → Create React App with CRACO
- Relative imports → Absolute imports with @ alias
- Vite-specific config → CRA/CRACO config
- Single-file structure → Organized multi-directory structure

All import paths updated systematically across 25+ TypeScript files.

## References

- [React Documentation](https://react.dev)
- [TypeScript Handbook](https://www.typescriptlang.org/docs/)
- [Tailwind CSS](https://tailwindcss.com/docs)
- [FastAPI Documentation](https://fastapi.tiangolo.com)
- [MongoDB Motor](https://motor.readthedocs.io)

---

**Last Updated**: January 2, 2026
**Version**: 1.0.0
**Maintainer**: Development Team
