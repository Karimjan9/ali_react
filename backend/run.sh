#!/bin/bash

# Simple Backend Runner
# Virtual muhit bilan yoki muhitsiz ishlaydi

cd "$(dirname "$0")"

echo "🐍 Starting Backend..."

# Check if venv exists
if [ -d "venv" ]; then
    echo "✅ Virtual environment topildi, activating..."
    source venv/bin/activate
else
    echo "⚠️  Virtual environment yo'q, global Python ishlatiladi"
fi

# Run backend
python manage.py runserver

