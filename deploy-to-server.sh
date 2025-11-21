#!/bin/bash

# SkillSwap VPS Deployment Script
# Server: baxadev@176.96.241.174
# Bu script proyektni serverga deploy qiladi va my_test saytiga xalaqit qilmaydi

set -e  # Xato bo'lsa to'xtatish

echo "🚀 SkillSwap Server Deployment Script"
echo "======================================"
echo "Server: baxadev@176.96.241.174"
echo ""

# Ranglar
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
NC='\033[0m' # No Color

# Server ma'lumotlari
SERVER_USER="baxadev"
SERVER_IP="176.96.241.174"
SERVER_HOST="${SERVER_USER}@${SERVER_IP}"
PROJECT_DIR="/var/www/skillswap"
BACKEND_DIR="$PROJECT_DIR/backend"
FRONTEND_DIR="$PROJECT_DIR/frontend"

# Portlar (my_test saytiga xalaqit qilmaydi)
FRONTEND_PORT=3001
BACKEND_PORT=8001

echo -e "${BLUE}📋 Serverga ulanish ma'lumotlari:${NC}"
echo "Server: $SERVER_HOST"
echo "Proyekt papkasi: $PROJECT_DIR"
echo "Frontend port: $FRONTEND_PORT"
echo "Backend port: $BACKEND_PORT"
echo ""

# 1. Proyektni serverga yuklash
echo -e "${YELLOW}📤 Proyektni serverga yuklayapman...${NC}"
echo "Parol so'raladi, iltimos kiriting:"

# Proyektni serverga yuklash
rsync -avz --exclude 'node_modules' --exclude '.next' --exclude 'venv' --exclude '__pycache__' --exclude '*.pyc' --exclude '.git' \
  ./ ${SERVER_HOST}:${PROJECT_DIR}/

echo -e "${GREEN}✅ Proyekt yuklandi${NC}"

# 2. Serverda deployment scriptni ishga tushirish
echo -e "${YELLOW}🔧 Serverda deployment jarayonini boshlayapman...${NC}"

ssh ${SERVER_HOST} << 'ENDSSH'
set -e

# Ranglar
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
NC='\033[0m'

PROJECT_DIR="/var/www/skillswap"
BACKEND_DIR="$PROJECT_DIR/backend"
FRONTEND_DIR="$PROJECT_DIR/frontend"
FRONTEND_PORT=3001
BACKEND_PORT=8001

echo -e "${BLUE}📋 Deployment boshlanmoqda...${NC}"

# Logs papkasini yaratish
mkdir -p $PROJECT_DIR/logs

# ============================================
# BACKEND TAYYORLASH
# ============================================
echo -e "${YELLOW}🔧 Backend tayyorlanmoqda...${NC}"

cd $BACKEND_DIR

# Virtual environment
if [ ! -d "venv" ]; then
    echo -e "${YELLOW}🐍 Virtual environment yaratilmoqda...${NC}"
    python3 -m venv venv
fi

source venv/bin/activate

# Dependencies
echo -e "${YELLOW}📦 Dependencies o'rnatilmoqda...${NC}"
pip install --upgrade pip setuptools wheel --quiet

# Install core packages first
echo -e "${YELLOW}📦 Core packages o'rnatilmoqda...${NC}"
pip install Django==4.2.16 --quiet || pip install "Django>=4.2,<5.0" --quiet || pip install Django --quiet
pip install djangorestframework==3.14.0 --quiet || pip install djangorestframework --quiet
pip install django-cors-headers==4.3.1 --quiet || pip install django-cors-headers --quiet
pip install django-filter==23.5 --quiet || pip install django-filter --quiet

# Install authentication
pip install djangorestframework-simplejwt==5.3.1 --quiet || pip install djangorestframework-simplejwt --quiet
pip install PyJWT==2.8.0 --quiet || pip install PyJWT --quiet

# Install database
pip install dj-database-url==2.1.0 --quiet || pip install dj-database-url --quiet

# Install utilities
pip install python-dotenv==1.0.0 --quiet || pip install python-dotenv --quiet
pip install python-dateutil==2.8.2 --quiet || pip install python-dateutil --quiet
pip install pytz==2024.1 --quiet || pip install pytz --quiet

# Install API documentation
pip install drf-spectacular==0.27.1 --quiet || pip install drf-spectacular --quiet

# Install production packages
pip install gunicorn==21.2.0 --quiet || pip install gunicorn --quiet
pip install whitenoise==6.6.0 --quiet || pip install whitenoise --quiet

# Install database drivers
pip install psycopg2-binary --quiet || pip install psycopg2-binary --no-binary psycopg2-binary --quiet || echo "psycopg2-binary skipped"

# Install image processing
pip install Pillow==10.2.0 --quiet || pip install Pillow --quiet

# Try to install remaining packages from requirements-simple.txt if it exists
if [ -f "requirements-simple.txt" ]; then
    echo -e "${YELLOW}📦 Qolgan paketlar o'rnatilmoqda...${NC}"
    pip install -r requirements-simple.txt --quiet 2>/dev/null || echo -e "${YELLOW}⚠️  Ba'zi paketlar o'rnatilmadi, lekin davom etilmoqda...${NC}"
fi

# Environment variables tekshirish
if [ ! -f ".env" ]; then
    echo -e "${YELLOW}⚙️  .env faylini yaratish kerak!${NC}"
    SECRET_KEY=$(openssl rand -hex 32)
    cat > .env << EOF
SECRET_KEY=$SECRET_KEY
DEBUG=False
ALLOWED_HOSTS=176.96.241.174,localhost,127.0.0.1
DATABASE_URL=sqlite:///db.sqlite3
CORS_ALLOWED_ORIGINS=http://localhost:$FRONTEND_PORT,http://176.96.241.174:8080,http://176.96.241.174:$FRONTEND_PORT
STATIC_ROOT=$BACKEND_DIR/staticfiles
MEDIA_ROOT=$BACKEND_DIR/media
EOF
    echo -e "${GREEN}✅ .env fayli yaratildi${NC}"
fi

# Migrations
echo -e "${YELLOW}🗄️  Database migrations bajarilmoqda...${NC}"
python manage.py migrate --noinput || python manage.py migrate

# Static files
echo -e "${YELLOW}📁 Static files yig'ilmoqda...${NC}"
python manage.py collectstatic --noinput || true

deactivate

# ============================================
# FRONTEND TAYYORLASH
# ============================================
echo -e "${YELLOW}🎨 Frontend tayyorlanmoqda...${NC}"

cd $FRONTEND_DIR

# Dependencies
echo -e "${YELLOW}📦 Dependencies o'rnatilmoqda...${NC}"
npm install --silent

# Environment variables tekshirish
if [ ! -f ".env.local" ]; then
    echo -e "${YELLOW}⚙️  .env.local faylini yaratish kerak!${NC}"
    cat > .env.local << EOF
NEXT_PUBLIC_API_URL=http://176.96.241.174:$BACKEND_PORT/api
NODE_ENV=production
PORT=$FRONTEND_PORT
EOF
    echo -e "${GREEN}✅ .env.local fayli yaratildi${NC}"
fi

# Build
echo -e "${YELLOW}🏗️  Frontend build qilinmoqda...${NC}"
npm run build

# ============================================
# PM2 KONFIGURATSIYASI
# ============================================
echo -e "${YELLOW}🔄 PM2 konfiguratsiyasi yaratilmoqda...${NC}"

cd $PROJECT_DIR

cat > ecosystem.config.js << EOF
module.exports = {
  apps: [
    {
      name: 'skillswap-backend',
      cwd: '$BACKEND_DIR',
      script: 'venv/bin/gunicorn',
      args: 'skillswap.wsgi:application --config gunicorn.conf.py',
      interpreter: 'none',
      env: {
        DJANGO_SETTINGS_MODULE: 'skillswap.settings',
        PYTHONPATH: '$BACKEND_DIR',
      },
      error_file: '$PROJECT_DIR/logs/backend-error.log',
      out_file: '$PROJECT_DIR/logs/backend-out.log',
      log_date_format: 'YYYY-MM-DD HH:mm:ss Z',
      merge_logs: true,
      autorestart: true,
      watch: false,
      max_memory_restart: '500M',
    },
    {
      name: 'skillswap-frontend',
      cwd: '$FRONTEND_DIR',
      script: 'npm',
      args: 'start',
      env: {
        NODE_ENV: 'production',
        PORT: $FRONTEND_PORT,
      },
      error_file: '$PROJECT_DIR/logs/frontend-error.log',
      out_file: '$PROJECT_DIR/logs/frontend-out.log',
      log_date_format: 'YYYY-MM-DD HH:mm:ss Z',
      merge_logs: true,
      autorestart: true,
      watch: false,
      max_memory_restart: '500M',
    },
  ],
};
EOF

# Systemd service yaratish
echo -e "${YELLOW}🔧 Systemd service yaratilmoqda...${NC}"
sudo tee /etc/systemd/system/swapskil-backend.service > /dev/null << SERVICEEOF
[Unit]
Description=Swapskil Backend Gunicorn Service
After=network.target

[Service]
User=baxadev
Group=baxadev
WorkingDirectory=$BACKEND_DIR
Environment="PATH=$BACKEND_DIR/venv/bin"
ExecStart=$BACKEND_DIR/venv/bin/gunicorn \
    --config gunicorn.conf.py \
    skillswap.wsgi:application
Restart=always
RestartSec=3
StandardOutput=append:$PROJECT_DIR/logs/gunicorn-service.log
StandardError=append:$PROJECT_DIR/logs/gunicorn-service-error.log

[Install]
WantedBy=multi-user.target
SERVICEEOF

# Systemd service ni reload va enable qilish
sudo systemctl daemon-reload
sudo systemctl enable swapskil-backend.service
sudo systemctl restart swapskil-backend.service

# PM2 ni ishga tushirish (frontend uchun)
echo -e "${YELLOW}🚀 PM2 bilan frontend ishga tushirilmoqda...${NC}"
pm2 delete skillswap-frontend 2>/dev/null || true
pm2 start ecosystem.config.js --only skillswap-frontend || pm2 start ecosystem.config.js
pm2 save

# ============================================
# NGINX KONFIGURATSIYASI
# ============================================
echo -e "${YELLOW}🌐 Nginx konfiguratsiyasi yaratilmoqda...${NC}"

sudo tee /etc/nginx/sites-available/swapskil > /dev/null << 'NGINXEOF'
upstream swapskil_backend {
    server 127.0.0.1:8001;
    keepalive 64;
}

upstream swapskil_frontend {
    server 127.0.0.1:3001;
    keepalive 64;
}

server {
    listen 8080;
    server_name 176.96.241.174;

    client_max_body_size 20M;

    location / {
        proxy_pass http://swapskil_frontend;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection 'upgrade';
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
        proxy_cache_bypass $http_upgrade;
        proxy_read_timeout 300s;
        proxy_connect_timeout 75s;
    }

    location /api/ {
        proxy_pass http://swapskil_backend;
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
        proxy_read_timeout 300s;
        proxy_connect_timeout 75s;
    }

    location /admin/ {
        proxy_pass http://swapskil_backend;
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
    }

    location /static/ {
        alias /var/www/skillswap/backend/staticfiles/;
        expires 30d;
        add_header Cache-Control "public, immutable";
    }

    location /media/ {
        alias /var/www/skillswap/backend/media/;
        expires 30d;
        add_header Cache-Control "public, immutable";
    }

    add_header X-Frame-Options "SAMEORIGIN" always;
    add_header X-Content-Type-Options "nosniff" always;
    add_header X-XSS-Protection "1; mode=block" always;
}
NGINXEOF

# Symbolic link
sudo ln -sf /etc/nginx/sites-available/swapskil /etc/nginx/sites-enabled/

# Firewall'da port ochish
sudo ufw allow 8080/tcp 2>/dev/null || echo "Firewall already configured or not active"

# Nginx test
echo -e "${YELLOW}🧪 Nginx konfiguratsiyasini tekshiryapman...${NC}"
sudo nginx -t

# Nginx restart
echo -e "${YELLOW}🔄 Nginx qayta ishga tushirilmoqda...${NC}"
sudo systemctl restart nginx

echo -e "${GREEN}✅ Deployment yakunlandi!${NC}"
echo ""
echo -e "${BLUE}📊 Systemd Service Status:${NC}"
sudo systemctl status swapskil-backend.service --no-pager -l || true

echo ""
echo -e "${BLUE}📊 PM2 Status (Frontend):${NC}"
pm2 status

echo ""
echo -e "${GREEN}🎉 Tayyor! Proyekt ishlayapti!${NC}"
echo "Frontend: http://176.96.241.174:8080"
echo "Backend API: http://176.96.241.174:8080/api/"
echo "Admin: http://176.96.241.174:8080/admin/"

ENDSSH

echo ""
echo -e "${GREEN}✅ Deployment muvaffaqiyatli yakunlandi!${NC}"
echo ""
echo -e "${BLUE}🌐 Test qiling:${NC}"
echo "Frontend: http://176.96.241.174:8080"
echo "Backend API: http://176.96.241.174:8080/api/"
echo "Admin: http://176.96.241.174:8080/admin/"

