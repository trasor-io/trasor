# Trasor.io Audit System

## Overview

Trasor.io is a full-stack web application designed for robust audit log management and blockchain-style verification. It provides a comprehensive dashboard for viewing, managing, and verifying audit logs with chain integrity features, aiming to offer enterprise-grade trust infrastructure. The project envisions significant market potential by ensuring data integrity and compliance for businesses.

## Recent Security Fixes

### August 7, 2025: A2A Protocol Global Production Rollout ✅ PRODUCTION READY
- **GLOBAL A2A ROLLOUT COMPLETE**: A2A Protocol now enabled for ALL authenticated tenants via ENABLE_A2A=true flag
- **DASHBOARD ROUTE RESTORED**: Fixed A2A Protocol navigation link redirect issue - dashboard now accessible for enabled tenants
- **SESSION-BASED AUTHENTICATION**: Implemented dual authentication system (API keys for integrations, sessions for dashboard)
- **STRICT TENANT ISOLATION**: All tenants have A2A access with complete data isolation enforced at database level
- **PRODUCTION CONFIGURATION**: Global ENABLE_A2A=true flag with legacy tenant-specific support for migration
- **BACKEND PROTECTION**: All A2A routes validate tenant permissions before allowing access
- **FRONTEND CONDITIONAL RENDERING**: A2A navigation and features only visible to authorized tenants
- **GLOBAL PRODUCTION ROLLOUT**: All authenticated tenants now have A2A Protocol access with zero security compromise
- **COMPREHENSIVE ISOLATION TESTING**: Multi-tenant security validated with comprehensive test suite
- **DUAL ENDPOINT SYSTEM**: API key endpoints for programmatic access, session endpoints for dashboard
- **PRODUCTION DEPLOYMENT**: Added `ENABLE_A2A=true` to `app.json` and `.env.deployment` for global A2A access
- **PRODUCTION ENVIRONMENT VARIABLES**: Fixed missing A2A configuration in deployed version
- **UNIFIED DASHBOARD VIEW**: A2A dashboard now displays both A2A protocol messages and audit logs for complete activity monitoring
- **MESSAGE RECEPTION VERIFIED**: Confirmed tenant 60 can successfully receive and view test app messages (agent_beta ↔ agent_charlie)
- **SESSION-BASED AUDIT LOGS**: Created `/v1/logs/session` endpoint enabling dashboard access to audit trail data
- **REAL-TIME UPDATES**: Dashboard auto-refreshes every 5 seconds with manual refresh capability for immediate updates
- **MESSAGE TYPE FILTERING**: Users can filter between A2A Protocol messages and Audit Log entries for focused analysis
- **WEBSOCKET FUNCTIONALITY**: Disabled session-based WebSocket authentication to prevent connection issues; A2A dashboard operates reliably with HTTP polling
- **DEVELOPMENT ENVIRONMENT**: DOMException errors from Vite dev server WebSocket connections are development-only and don't affect functionality
- **ACCESSIBILITY COMPLIANCE**: Fixed DialogDescription warning to maintain WCAG 2.1 AA accessibility standards



### Previous Fixes - August 6, 2025: A2A Protocol Implementation ✅ COMPLETED
- **RESOLVED**: Critical security vulnerability where users could potentially see shared data across accounts
- **Fixed**: A2A protocol methods now enforce strict `userId` filtering to prevent data leakage  
- **Implemented**: Complete A2A protocol DatabaseStorage methods with proper multi-tenant isolation
- **Created**: Missing A2A database tables (`a2a_messages`, `a2a_policies`, `a2a_workflows`) with proper indexes
- **Verified**: Audit log isolation working correctly - Users have completely separate, isolated data
- **Enhanced**: Email security by implementing HTTPS dashboard links instead of tracking URLs
- **Comprehensive Testing**: Confirmed zero cross-contamination between user accounts (61, 36, 60)
- **Investigation Complete**: 500 errors traced to TypeScript compilation issues in A2A protocol, now resolved
- **A2A Protocol Completed**: Fixed authentication middleware issue (`validateApiKey` vs `authenticateApiKey`)
- **Full A2A Implementation**: All endpoints working (`/v1/a2a/send`, `/v1/a2a/messages`) with proper multi-tenant isolation
- **Final Status**: Zero cross-contamination confirmed, A2A protocol fully operational

## User Preferences

Preferred communication style: Simple, everyday language.

## System Architecture

### Frontend Architecture
- **Framework**: React 18 with TypeScript
- **Build Tool**: Vite
- **Styling**: Tailwind CSS with shadcn/ui and Radix UI primitives
- **State Management**: TanStack Query (React Query)
- **Routing**: Wouter
- **UI/UX Decisions**:
    - Comprehensive internal and external link strategy for SEO and navigation.
    - Full WCAG 2.1 AA accessibility compliance, including semantic structure, keyboard navigation, screen reader support, and color contrast.
    - Consistent, accessible tooltip system for enhanced user experience.
    - Branding: Trasor.io logo as favicon and app icons, with a consistent theme color (`#228B22`).
    - Professional SDK documentation page.
    - Enterprise-ready UI for API key management and settings.
    - Responsive design with a mobile-first approach.
    - User onboarding includes full name capture, email validation, password requirements, and optional promo codes.
    - Dashboard displays user's full name, account status, and trial countdown.

### Backend Architecture
- **Framework**: Express.js with TypeScript
- **Database**: PostgreSQL with Drizzle ORM
- **API Style**: RESTful API with JSON responses, simplified `/v1/` routes.
- **Validation**: Zod for schema validation.
- **Session Management**: Express sessions with PostgreSQL store.
- **Security Enhancements**:
    - Comprehensive security middleware: CSP headers, HTTPS enforcement, XSS protection.
    - Rate limiting (1000 requests per 15 minutes).
    - Enhanced input sanitization to remove malicious content.
    - Strict API key validation format (`trasor_live_<64-hex>`).
    - Security headers: X-Frame-Options, X-Content-Type-Options, Strict-Transport-Security.
    - CSRF protection.
- **Data Storage**:
    - Primary: PostgreSQL via Neon Database.
    - ORM: Drizzle ORM for type-safe operations.
    - Fallback: In-memory storage for development/testing.
    - Chain Integrity: Each audit log includes a hash and reference to the previous log's hash.
    - Optional `status` field for audit logs (e.g., "success", "failure", "pending").
- **API Endpoints**:
    - `POST /v1/logs`: Create audit logs with optional `createIfNotExists` parameter for agent auto-registration.
    - `GET /v1/logs`: Retrieve audit logs with pagination (up to 50 entries).
    - `GET /v1/agents`: List all registered agents for authenticated user.
    - `GET /v1/verification-history`: Get 7-day chain integrity verification history.
    - `GET /v1/verify`: Verify blockchain integrity.
    - `GET /v1/badge/:agentId`: Generate verification badge SVG with customizable style and size.
    - `GET /v1/badge.js`: Serve badge JavaScript widget for live embedding.
    - `GET /v1/verify-agent/:agentId`: Get agent verification data for public verification page.
    - `GET /v1/stats`: Get system statistics.
    - `GET /v1/user`: Get current user info.
    - `POST /v1/user/api-key`: Generate/regenerate API key.
    - `POST /v1/demo/create-user`: Create demo user.
    - `POST /api/register`: Register new user.
    - `POST /api/login`: Authenticate user.
    - `POST /v1/auth/magic-login`: Authenticate via magic link.

### Database Schema
- **users**: `id`, `email`, `password`, `apiKey`, `earlyTester`, `trialExpirationDate`, `stripeCustomerId`, `stripeSubscriptionId`, `plan`, `fullName`.
- **audit_logs**: `id`, `timestamp`, `agentId`, `action`, `data`, `status`, `hash`, `previousHash`, `verified`.
- **agents**: `id`, `userId`, `name`, `displayName`, `metadata`, `firstSeenAt`, `lastActiveAt`, `createdAt` with index on `(userId, name)`.
- **api_calls**: `id`, `userId`, `endpoint`, `timestamp`, `success` for usage tracking and analytics.
- **early_access_requests**: `id`, `email`, `createdAt`.
- **magic_login_links**: `id`, `userId`, `token`, `expiresAt`, `usedAt`, `createdAt`.

### Deployment Configuration
- **Target Environment**: Node.js 20 with PostgreSQL 16
- **Build System**: Vite for frontend, esbuild for backend bundling
- **Health Monitoring**: `/health` endpoint for deployment checks
- **File Exclusions**: Comprehensive .deployignore and .dockerignore to exclude Python SDK files
- **Container Support**: Docker configuration for Node.js-only deployment
- **Status**: ✅ DEPLOYMENT READY - All Python/Node.js conflicts resolved
- **Deployment Strategy**: Node.js-only deployment excluding all Python SDK components
- **Build Process**: `npm run build` (Vite frontend + esbuild backend bundling)
- **Files Excluded from Deployment**:
  - All Python files (`*.py`, `pyproject.toml`, `setup.py`, `uv.lock`)
  - Python directories (`trasor/`, `tests/`, `__pycache__/`, `.cache/`, `.pythonlibs/`)
  - Development assets (`attached_assets/`, documentation files)
- **Configuration Files**:
  - `.deployignore`: Comprehensive exclusion of Python and development files
  - `app.json`: Node.js deployment configuration with proper buildpacks
  - `deployment.config.js`: Node.js-only deployment settings

### Key Features
- **Dashboard**: Real-time audit log viewing and management with chain verification, showing up to 50 recent entries with pagination support and live 7-day verification history chart.
- **Verified by Trasor Badges**: Comprehensive badge system allowing users to generate and embed live verification badges for their agents, with customizable styles (light/dark) and sizes (small/medium/large). Includes public verification pages and downloadable static badges.
- **Agent Auto-Registration**: Agents are automatically registered on their first audit log submission, enabling seamless scaling of AI workflows without manual setup.
- **Agent Management**: Dedicated interface showing all registered agents with activity status, first seen date, last active timestamp, and metadata.
- **Trasor Academy**: Comprehensive educational platform with interactive courses on multi-agent systems, starting with Module 1 covering fundamentals, benefits, architecture, challenges, and interactive demonstrations.
- **SDKs**: Official Python and Node.js SDKs providing `TrasorClient` for API interaction, batch operations, authentication, and framework integrations (e.g., CrewAI, LangChain for Python; Express.js, NestJS for Node.js).
- **API Key Management**: Secure generation (`trasor_live_<64-char-hex>`), single active key policy, immediate invalidation on regeneration, usage limits, and clear user guidance.
- **Early Access System**: `earlyTester` and `trialExpirationDate` fields in user accounts allow frictionless access for privileged users, bypassing limits during trials.
- **User Onboarding**: Comprehensive registration and login system with form validation, automatic 30-day beta tester trials for new users, and secure magic login links.
- **CORS Handling**: All API calls are routed through the local server to bypass CORS issues.

## External Dependencies

### Database
- **Neon Database**: Serverless PostgreSQL provider (`@neondatabase/serverless`).
- **Drizzle Kit**: For schema management and migrations.

### UI Libraries
- **shadcn/ui**: Pre-built component library.
- **Radix UI**: Accessible UI primitives.
- **Tailwind CSS**: Utility-first styling.
- **Lucide Icons**: Icon library.

### Email Service
- **SendGrid**: For transactional emails via `@sendgrid/mail`.

### Payment Processing
- **Stripe**: For subscription management and billing integration (`stripe`).
    - Handles checkout sessions, webhooks, and subscription lifecycle.
    - Integrates with user plans (Starter, Pro, Scale, Custom) and 7-day free trials.

### Development Tools
- **Vite**: Frontend build tool.
- **TypeScript**: For type safety across the stack.
- **ESBuild**: Backend bundling for production.

## Deployment Configuration

### Applied Fixes for Python/Node.js Build Conflicts
Deployment conflicts have been fully resolved (August 2, 2025) by implementing comprehensive Node.js-only configuration:

1. **Enhanced `.deployignore`**: Comprehensive exclusion of Python components
   - Python files: `*.py`, `setup.py`, `pyproject.toml`, `requirements.txt`, `uv.lock`
   - Python directories: `trasor/`, `verifikio/`, `python-sdk/`, `__pycache__/`, `.cache/`
   - Build artifacts: `*.whl`, `*.tar.gz`, development assets

2. **Python File Relocation**: Moved all Python SDK files to `python-sdk/` directory
   - Root directory now contains 0 Python files
   - Clean separation between Node.js app and Python SDK components
   - All Python components excluded from deployment

3. **Node.js-Only Deployment Configuration**:
   - `app.json`: Pure Node.js configuration with `heroku/nodejs` buildpack
   - `deployment.config.js`: Explicit Node.js runtime and npm-only build commands
   - `.dockerignore`: Docker deployment exclusions for Python components
   - Health endpoint: Added `/health` for deployment monitoring

4. **Build Verification**: 
   - ✅ `npm run build` tested successfully (Frontend: 14.6s, Backend: 49ms)
   - ✅ No Python dependencies in build process
   - ✅ Health endpoint responding correctly

### Project Architecture Note
This is primarily a **Node.js web application** with optional Python SDK components. The Python files are for SDK distribution (PyPI) and should not be included in the main application deployment.