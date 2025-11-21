FROM python:3.11-slim

# Set environment variables
ENV PYTHONDONTWRITEBYTECODE=1
ENV PYTHONUNBUFFERED=1

# Set work directory
WORKDIR /app

# Install system dependencies
RUN apt-get update && apt-get install -y \
    postgresql-client \
    build-essential \
    libpq-dev \
    && rm -rf /var/lib/apt/lists/*

# Install Python dependencies
COPY requirements-simple.txt .
RUN pip install --upgrade pip && \
    pip install -r requirements-simple.txt && \
    pip install psycopg2-binary gunicorn

# Copy project
COPY . .

# Create necessary directories
RUN mkdir -p staticfiles media

# Collect static files (will run again in docker-compose)
RUN python manage.py collectstatic --noinput || true

EXPOSE 8000

CMD ["gunicorn", "skillswap.wsgi:application", "--bind", "0.0.0.0:8000"]

