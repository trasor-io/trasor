#!/bin/bash
# Deployment preparation script for Node.js only deployment
# This script removes Python-related build artifacts that could conflict with deployment

echo "🧹 Cleaning Python build artifacts..."

# Remove Python build directories
rm -rf build/
rm -rf *.egg-info/
rm -rf __pycache__/
rm -rf .cache/
rm -rf .uv/
rm -rf .pytest_cache/

# Remove Python package files
rm -f dist/*.whl
rm -f dist/*.tar.gz
rm -f dist.zip

# Remove Python cache files
find . -name "*.pyc" -delete 2>/dev/null || true
find . -name "*.pyo" -delete 2>/dev/null || true
find . -name "*.pyd" -delete 2>/dev/null || true
find . -name "__pycache__" -type d -exec rm -rf {} + 2>/dev/null || true

echo "✅ Python build artifacts cleaned"
echo "🚀 Ready for Node.js deployment"
echo ""
echo "To deploy, ensure you're using:"
echo "- Build command: npm run build"
echo "- Start command: npm run start"
echo "- Runtime: Node.js 20"