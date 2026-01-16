# FCF (Frontiersmen Camping Fellowship) Website

## Overview

This is a web application for the Frontiersmen Camping Fellowship (FCF), a special program of Royal Rangers that develops men and boys through frontier skills, Christian brotherhood, and meaningful service. The site serves as a digital hub for FCF members, providing information about the organization, interactive trail progression tracking, territory/chapter management, event coordination, and access to official FCF documents and resources.

## User Preferences

Preferred communication style: Simple, everyday language.

## System Architecture

### Frontend Architecture
- **Framework**: React 18 with TypeScript
- **Routing**: Wouter (lightweight React router)
- **State Management**: TanStack React Query for server state, localStorage for client-side persistence
- **Styling**: Tailwind CSS v4 with custom theme variables, shadcn/ui components (New York style)
- **Animations**: Framer Motion for UI animations
- **Icons**: Lucide React
- **Build Tool**: Vite with custom plugins for Replit integration

### Backend Architecture
- **Runtime**: Node.js with Express
- **Language**: TypeScript (ESM modules)
- **API Pattern**: RESTful JSON API mounted at `/api/*`
- **Database ORM**: Drizzle ORM with PostgreSQL dialect
- **Session Management**: Express sessions (connect-pg-simple for production)

### Project Structure
```
├── client/           # Frontend React application
│   ├── src/
│   │   ├── components/   # Reusable UI components
│   │   ├── data/         # Static data files and type definitions
│   │   ├── pages/        # Route page components
│   │   └── lib/          # Utilities (queryClient, utils)
│   └── public/           # Static assets
├── server/           # Backend Express application
│   ├── index.ts      # Server entry point
│   ├── routes.ts     # API route definitions
│   ├── storage.ts    # Database abstraction layer
│   └── db.ts         # Database connection
├── shared/           # Shared types and schemas
│   └── schema.ts     # Drizzle schema + Zod validation
└── migrations/       # Drizzle database migrations
```

### Data Flow Pattern
1. Frontend components use React Query to fetch/mutate data via `/api/*` endpoints
2. Express routes validate requests with Zod schemas (drizzle-zod)
3. Storage layer (DatabaseStorage class) handles all Drizzle ORM operations
4. Shared schema ensures type safety between frontend and backend

### Key Features
- **Interactive Trail Maps**: Visual progression tracking for FCF advancement levels (Frontiersman → Buckskin → Wilderness)
- **Territory Map**: US map with FCF territory boundaries, chapter information, and leadership data
- **Leadership Management**: Editable slots for chapter/national leadership with passcode protection
- **Event Management**: CRUD operations for FCF events with registration links
- **FCF Documents**: Organized document library with PDF links and icon sprite sheet
- **Frontier Merit Trails**: Multiple skill-based progression trails (Tribesman, Rifleman, Scrivener, etc.)

### Build Configuration
- Development: `npm run dev` starts Vite dev server with HMR
- Production: `npm run build` bundles client with Vite, server with esbuild
- Database: `npm run db:push` pushes schema changes via Drizzle Kit

## External Dependencies

### Database
- **PostgreSQL**: Primary data store via `DATABASE_URL` environment variable
- **Drizzle ORM**: Schema definition, migrations, and query building

### Frontend Libraries
- **@tanstack/react-query**: Server state management and caching
- **framer-motion**: Animation library for UI transitions
- **canvas-confetti**: Celebration effects for trail completion
- **d3-geo + topojson-client**: Geographic rendering for territory map
- **wouter**: Client-side routing

### UI Component System
- **shadcn/ui**: Pre-built accessible components (Radix UI primitives)
- **Tailwind CSS**: Utility-first styling with custom theme
- **Lucide React**: Icon library

### External Data Sources
- **US Atlas TopoJSON**: `https://cdn.jsdelivr.net/npm/us-atlas@3/states-10m.json` for state boundaries
- **FCF Document PDFs**: Hosted on external domains (wsimg.com, nationalfcf.com)

### Environment Variables
- `DATABASE_URL`: PostgreSQL connection string (required)
- `VITE_ADMIN_PASSCODE`: Optional passcode for edit mode protection

### Fonts (Google Fonts)
- Cinzel: Display headings
- Rye: Western-style accent text
- Merriweather: Serif body text
- Inter: Sans-serif UI text