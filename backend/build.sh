#!/bin/bash
# Render build script for backend

set -e

echo "🔧 Backend build boshlandi..."

# Install dependencies
echo "📦 Dependencies o'rnatilmoqda..."
pip install -r requirements-simple.txt

# Database migrations
echo "🗄️  Database migrations bajarilmoqda..."
python manage.py migrate --noinput

# Collect static files
echo "📁 Static files yig'ilmoqda..."
python manage.py collectstatic --noinput

echo "✅ Backend build yakunlandi!"

