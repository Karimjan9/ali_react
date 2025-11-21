# 🚀 SkillSwap Deployment Guide

This guide provides comprehensive instructions for deploying the SkillSwap platform to production.

## 📋 Table of Contents

1. [Prerequisites](#prerequisites)
2. [Database Setup](#database-setup)
3. [Backend Deployment](#backend-deployment)
4. [Frontend Deployment](#frontend-deployment)
5. [Environment Configuration](#environment-configuration)
6. [Post-Deployment](#post-deployment)

---

## Prerequisites

### Required Software
- **Python 3.11+**
- **Node.js 18+**
- **PostgreSQL 15+**
- **Redis 7+**
- **Git**

### Recommended Services
- **Backend Hosting**: Render, DigitalOcean, AWS EC2, or Heroku
- **Frontend Hosting**: Vercel or Netlify
- **Database**: Supabase, AWS RDS, or DigitalOcean Managed PostgreSQL
- **Redis**: Redis Cloud, AWS ElastiCache, or DigitalOcean Managed Redis
- **File Storage**: AWS S3 or Cloudinary
- **Email**: SendGrid, AWS SES, or Mailgun

---

## Database Setup

### 1. Create PostgreSQL Database

```bash
# Local development
createdb skillswap_db

# Or using PostgreSQL client
psql -U postgres
CREATE DATABASE skillswap_db;
CREATE USER skillswap_user WITH PASSWORD 'your_secure_password';
GRANT ALL PRIVILEGES ON DATABASE skillswap_db TO skillswap_user;
```

### 2. Production Database (Supabase Example)

1. Go to [Supabase](https://supabase.com)
2. Create new project
3. Copy the connection string
4. Update your `.env` file

---

## Backend Deployment

### Option 1: Render (Recommended for Beginners)

#### Step 1: Prepare Repository

```bash
# Ensure all changes are committed
git add .
git commit -m "Prepare for deployment"
git push origin main
```

#### Step 2: Create Render Account

1. Go to [Render.com](https://render.com)
2. Sign up and connect GitHub

#### Step 3: Create Web Service

1. Click "New +" → "Web Service"
2. Connect your repository
3. Configure:
   - **Name**: skillswap-backend
   - **Environment**: Python 3
   - **Build Command**: `pip install -r backend/requirements.txt`
   - **Start Command**: `cd backend && gunicorn skillswap.wsgi:application`
   - **Instance Type**: Free (for testing) or Starter ($7/month)

#### Step 4: Add Environment Variables

```env
PYTHON_VERSION=3.11
SECRET_KEY=<generate-long-random-string>
DEBUG=False
ALLOWED_HOSTS=skillswap-backend.onrender.com,yourdomain.com
DATABASE_URL=<your-postgres-url>
REDIS_URL=<your-redis-url>
OPENAI_API_KEY=<your-openai-key>
FRONTEND_URL=https://your-frontend-url.vercel.app
CORS_ALLOWED_ORIGINS=https://your-frontend-url.vercel.app
```

#### Step 5: Create Redis Instance

1. In Render dashboard, click "New +" → "Redis"
2. Name it `skillswap-redis`
3. Copy the Redis URL
4. Add to environment variables

#### Step 6: Deploy

1. Click "Create Web Service"
2. Wait for build to complete
3. Your API will be live at `https://skillswap-backend.onrender.com`

### Option 2: DigitalOcean App Platform

```bash
# Create app.yaml
cat > app.yaml << EOF
name: skillswap-backend
region: nyc
services:
- name: web
  github:
    repo: your-username/skillswap
    branch: main
    deploy_on_push: true
  build_command: pip install -r backend/requirements.txt
  run_command: cd backend && gunicorn skillswap.wsgi:application
  envs:
  - key: SECRET_KEY
    value: your-secret-key
  - key: DATABASE_URL
    value: \${db.DATABASE_URL}
  - key: REDIS_URL
    value: \${redis.REDIS_URL}
databases:
- name: db
  engine: PG
  version: "15"
redis:
- name: redis
  engine: REDIS
EOF
```

### Option 3: AWS EC2 (Advanced)

```bash
# SSH into your EC2 instance
ssh -i your-key.pem ubuntu@your-ec2-ip

# Install dependencies
sudo apt update
sudo apt install python3.11 python3-pip postgresql redis-server nginx -y

# Clone repository
git clone https://github.com/your-username/skillswap.git
cd skillswap/backend

# Create virtual environment
python3.11 -m venv venv
source venv/bin/activate

# Install dependencies
pip install -r requirements.txt

# Set up environment
cp .env.example .env
nano .env  # Edit with your values

# Run migrations
python manage.py migrate

# Collect static files
python manage.py collectstatic --noinput

# Create superuser
python manage.py createsuperuser

# Set up Gunicorn with systemd
sudo nano /etc/systemd/system/skillswap.service
```

Add to service file:

```ini
[Unit]
Description=SkillSwap gunicorn daemon
After=network.target

[Service]
User=ubuntu
Group=www-data
WorkingDirectory=/home/ubuntu/skillswap/backend
Environment="PATH=/home/ubuntu/skillswap/backend/venv/bin"
ExecStart=/home/ubuntu/skillswap/backend/venv/bin/gunicorn \
          --workers 3 \
          --bind unix:/run/skillswap.sock \
          skillswap.wsgi:application

[Install]
WantedBy=multi-user.target
```

```bash
# Start service
sudo systemctl start skillswap
sudo systemctl enable skillswap

# Configure Nginx
sudo nano /etc/nginx/sites-available/skillswap
```

Add Nginx config:

```nginx
server {
    listen 80;
    server_name your-domain.com;

    location = /favicon.ico { access_log off; log_not_found off; }
    
    location /static/ {
        root /home/ubuntu/skillswap/backend;
    }
    
    location /media/ {
        root /home/ubuntu/skillswap/backend;
    }

    location / {
        include proxy_params;
        proxy_pass http://unix:/run/skillswap.sock;
    }
}
```

```bash
# Enable site
sudo ln -s /etc/nginx/sites-available/skillswap /etc/nginx/sites-enabled
sudo nginx -t
sudo systemctl restart nginx

# Set up SSL with Certbot
sudo apt install certbot python3-certbot-nginx -y
sudo certbot --nginx -d your-domain.com
```

---

## Frontend Deployment

### Option 1: Vercel (Recommended)

#### Step 1: Install Vercel CLI

```bash
npm install -g vercel
```

#### Step 2: Deploy

```bash
cd frontend
vercel
```

Follow prompts:
- Set up and deploy: Yes
- Which scope: Your account
- Link to existing project: No
- Project name: skillswap-frontend
- Directory: ./
- Override settings: No

#### Step 3: Add Environment Variables

```bash
vercel env add NEXT_PUBLIC_API_URL production
# Enter: https://skillswap-backend.onrender.com

vercel env add NEXT_PUBLIC_WS_URL production
# Enter: wss://skillswap-backend.onrender.com
```

#### Step 4: Deploy to Production

```bash
vercel --prod
```

Your site will be live at: `https://skillswap-frontend.vercel.app`

### Option 2: Netlify

```bash
cd frontend

# Install Netlify CLI
npm install -g netlify-cli

# Build project
npm run build

# Deploy
netlify deploy --prod
```

Configure environment variables in Netlify dashboard.

### Option 3: Self-Hosted with Nginx

```bash
# Build Next.js app
cd frontend
npm run build

# Copy build to server
scp -r .next package.json your-server:/var/www/skillswap-frontend/

# On server, install dependencies and start
cd /var/www/skillswap-frontend
npm install --production
pm2 start npm --name "skillswap-frontend" -- start
```

---

## Environment Configuration

### Backend `.env` (Production)

```env
# Django
SECRET_KEY=your-very-long-random-secret-key-change-this
DEBUG=False
ALLOWED_HOSTS=api.yourdomain.com,yourdomain.com

# Database
DATABASE_URL=postgresql://user:password@host:5432/database

# Redis
REDIS_URL=redis://redis-host:6379/0
CELERY_BROKER_URL=redis://redis-host:6379/0
CELERY_RESULT_BACKEND=redis://redis-host:6379/0

# JWT
JWT_SECRET_KEY=another-long-random-secret-key
JWT_ACCESS_TOKEN_LIFETIME=60
JWT_REFRESH_TOKEN_LIFETIME=1440

# CORS
CORS_ALLOWED_ORIGINS=https://yourdomain.com,https://www.yourdomain.com

# AI Services
OPENAI_API_KEY=sk-your-openai-api-key

# Email (SendGrid example)
EMAIL_BACKEND=django.core.mail.backends.smtp.EmailBackend
EMAIL_HOST=smtp.sendgrid.net
EMAIL_PORT=587
EMAIL_USE_TLS=True
EMAIL_HOST_USER=apikey
EMAIL_HOST_PASSWORD=your-sendgrid-api-key

# AWS S3 (Optional)
AWS_ACCESS_KEY_ID=your-access-key
AWS_SECRET_ACCESS_KEY=your-secret-key
AWS_STORAGE_BUCKET_NAME=skillswap-media
AWS_S3_REGION_NAME=us-east-1

# Frontend
FRONTEND_URL=https://yourdomain.com

# Platform
PLATFORM_FEE_PERCENTAGE=3.0
```

### Frontend `.env.local` (Production)

```env
NEXT_PUBLIC_API_URL=https://api.yourdomain.com
NEXT_PUBLIC_WS_URL=wss://api.yourdomain.com
```

---

## Post-Deployment

### 1. Run Migrations

```bash
python manage.py migrate
```

### 2. Create Superuser

```bash
python manage.py createsuperuser
```

### 3. Load Initial Data (Optional)

```bash
# Create skill categories
python manage.py shell
```

```python
from apps.skills.models import SkillCategory

categories = [
    {'name': 'Programming', 'icon': 'code', 'color': '#3b82f6'},
    {'name': 'Design', 'icon': 'palette', 'color': '#8b5cf6'},
    {'name': 'Languages', 'icon': 'globe', 'color': '#10b981'},
    {'name': 'Music', 'icon': 'music', 'color': '#f59e0b'},
    {'name': 'Business', 'icon': 'briefcase', 'color': '#ef4444'},
    {'name': 'Writing', 'icon': 'pen', 'color': '#6366f1'},
]

for cat in categories:
    SkillCategory.objects.get_or_create(**cat)
```

### 4. Set Up Celery Workers

#### Using Supervisor (Production)

```bash
sudo apt install supervisor

sudo nano /etc/supervisor/conf.d/skillswap-celery.conf
```

```ini
[program:skillswap-celery]
command=/home/ubuntu/skillswap/backend/venv/bin/celery -A skillswap worker -l info
directory=/home/ubuntu/skillswap/backend
user=ubuntu
autostart=true
autorestart=true
redirect_stderr=true
stdout_logfile=/var/log/skillswap/celery.log

[program:skillswap-celery-beat]
command=/home/ubuntu/skillswap/backend/venv/bin/celery -A skillswap beat -l info
directory=/home/ubuntu/skillswap/backend
user=ubuntu
autostart=true
autorestart=true
redirect_stderr=true
stdout_logfile=/var/log/skillswap/celery-beat.log
```

```bash
sudo supervisorctl reread
sudo supervisorctl update
sudo supervisorctl start all
```

### 5. Set Up Monitoring

#### Install Sentry (Error Tracking)

```bash
pip install sentry-sdk
```

Add to `settings.py`:

```python
import sentry_sdk
from sentry_sdk.integrations.django import DjangoIntegration

sentry_sdk.init(
    dsn="your-sentry-dsn",
    integrations=[DjangoIntegration()],
    environment="production",
    traces_sample_rate=1.0,
)
```

### 6. Configure Custom Domain

#### Backend (API)

1. Add A record: `api.yourdomain.com` → Your server IP
2. Update `ALLOWED_HOSTS` in Django settings
3. Update SSL certificate

#### Frontend

1. In Vercel/Netlify, go to Domains
2. Add custom domain: `yourdomain.com`
3. Update DNS records as instructed

### 7. Security Checklist

- [ ] Change all default passwords
- [ ] Generate new SECRET_KEY
- [ ] Enable HTTPS/SSL
- [ ] Set DEBUG=False
- [ ] Configure CORS properly
- [ ] Enable database backups
- [ ] Set up rate limiting
- [ ] Configure firewall rules
- [ ] Enable Redis password authentication
- [ ] Review Django security settings

---

## Maintenance

### Database Backups

```bash
# Automated daily backups
crontab -e

# Add:
0 2 * * * pg_dump skillswap_db > /backups/skillswap_$(date +\%Y\%m\%d).sql
0 3 * * * find /backups -name "skillswap_*.sql" -mtime +7 -delete
```

### Update Deployment

```bash
# Backend
git pull origin main
pip install -r requirements.txt
python manage.py migrate
python manage.py collectstatic --noinput
sudo systemctl restart skillswap

# Frontend (automatic with Vercel/Netlify on git push)
git push origin main
```

---

## Troubleshooting

### Common Issues

1. **Database connection failed**
   - Check DATABASE_URL is correct
   - Verify database server is running
   - Check firewall rules

2. **Static files not loading**
   - Run `collectstatic`
   - Check Nginx/web server configuration
   - Verify S3 settings if using cloud storage

3. **WebSocket connection failed**
   - Check Redis is running
   - Verify Channels configuration
   - Update WebSocket URL in frontend

4. **Celery tasks not running**
   - Check Redis connection
   - Verify Celery worker is running
   - Check logs: `sudo supervisorctl tail skillswap-celery`

### Logs

```bash
# Django logs
tail -f /var/log/skillswap/app.log

# Nginx logs
tail -f /var/log/nginx/error.log

# Celery logs
tail -f /var/log/skillswap/celery.log

# PostgreSQL logs
sudo tail -f /var/log/postgresql/postgresql-15-main.log
```

---

## Performance Optimization

### Backend

1. **Enable caching**
```python
CACHES = {
    'default': {
        'BACKEND': 'django_redis.cache.RedisCache',
        'LOCATION': REDIS_URL,
        'OPTIONS': {
            'CLIENT_CLASS': 'django_redis.client.DefaultClient',
        }
    }
}
```

2. **Database optimization**
   - Add indexes for frequently queried fields
   - Use `select_related` and `prefetch_related`
   - Enable connection pooling

3. **Use CDN for static files**
   - Configure AWS CloudFront
   - Or use Cloudflare

### Frontend

1. **Image optimization**
   - Use Next.js Image component
   - Enable automatic image optimization

2. **Code splitting**
   - Lazy load components
   - Dynamic imports

3. **Caching**
   - Configure proper cache headers
   - Use SWR for data fetching

---

## Support

For issues or questions:
- Email: support@skillswap.com
- Documentation: https://docs.skillswap.com
- GitHub Issues: https://github.com/yourorg/skillswap/issues

---

**Congratulations! Your SkillSwap platform is now live! 🎉**


