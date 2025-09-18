# Deployment Guide for Trasor.io

## Project Structure

This is a **Node.js application** with optional Python SDK components. The main application is built with:
- **Primary**: Node.js/Express backend + React frontend
- **Secondary**: Python SDK for library distribution (optional, excluded from deployment)

## Deployment Configuration

### For Replit Deployment:

1. **Runtime**: Node.js 20 (primary)
2. **Build Command**: `npm run build`
3. **Start Command**: `npm run start`
4. **Port**: 5000

### Python SDK Components (Optional)

The Python files in this project are for SDK distribution and should NOT be deployed as the main application. They include:
- `setup.py` - Python package setup
- `pyproject.toml` - Package configuration
- `verifikio/` - Python SDK source code
- `tests/` - Python SDK tests

These are standalone components for PyPI distribution, not part of the main web application.

## Deployment Steps

1. Ensure Node.js runtime is selected
2. Install dependencies: `npm install`
3. Build the application: `npm run build`
4. Start the application: `npm run start`
5. Application will be available on port 5000

## Environment Variables Required

- `DATABASE_URL` - PostgreSQL connection string
- `SENDGRID_API_KEY` - SendGrid email service
- `STRIPE_SECRET_KEY` - Stripe payment processing
- `STRIPE_WEBHOOK_SECRET` - Stripe webhook verification
- `STRIPE_PRICE_ID_STARTER` - Stripe price ID for Starter plan
- `STRIPE_PRICE_ID_PRO` - Stripe price ID for Pro plan
- `STRIPE_PRICE_ID_SCALE` - Stripe price ID for Scale plan

## Deployment Fixes Applied

To resolve Python/Node.js build conflicts and pypika dependency errors:

1. **Enhanced `.deployignore`** - Comprehensive exclusion of Python files:
   - `setup.py`, `pyproject.toml`, `requirements.txt`, `runtime.txt`, `uv.lock`
   - Python build directories (`build/`, `dist/`, `*.egg-info/`, `__pycache__/`, `.cache/`, `.uv/`)
   - Python SDK source code (`verifikio/`, `trasor/`)
   - Python test directories and cache files
   - Build artifacts (`*.whl`, `*.tar.gz`, `*.so`)

2. **Created `deployment.config.js`** - Node.js-only deployment configuration:
   - Explicit Node.js 20 runtime specification
   - Clean build commands (`npm run build`, `npm run start`)
   - Comprehensive ignore patterns for Python components

3. **Removed Python build artifacts**:
   - Cleaned `__pycache__` directories from trasor/ package
   - Removed existing Python wheel and tar.gz files
   - Eliminated conflicting build directories

4. **Created `prepare-deployment.sh`** - Deployment preparation script:
   - Automated cleanup of Python build artifacts
   - Pre-deployment verification steps
   - Clear deployment instructions

## Troubleshooting

If deployment still fails with Python-related errors:
1. Verify `.deployignore` is being respected
2. Check that only Node.js buildpack is configured
3. Ensure no Python dependencies in build pipeline
4. Contact Replit support if Python build system persists