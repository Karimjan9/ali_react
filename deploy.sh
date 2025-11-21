#!/bin/bash

# SkillSwap VPS Deployment Script
# Bu script proyektni VPS serverga deploy qilish uchun

set -e  # Xato bo'lsa to'xtatish

echo "🚀 SkillSwap Deployment Script"
echo "================================"

# Ranglar
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
NC='\033[0m' # No Color

# Proyekt papkasi
PROJECT_DIR="/var/www/skillswap"
BACKEND_DIR="$PROJECT_DIR/backend"
FRONTEND_DIR="$PROJECT_DIR/frontend"

# Tekshirishlar
check_command() {
    if ! command -v $1 &> /dev/null; then
        echo -e "${RED}❌ $1 topilmadi! Avval o'rnating: $2${NC}"
        exit 1
    fi
    echo -e "${GREEN}✅ $1 topildi${NC}"
}

echo -e "${YELLOW}📋 Kerakli dasturlarni tekshiryapman...${NC}"
check_command "node" "curl -fsSL https://deb.nodesource.com/setup_18.x | sudo -E bash - && sudo apt install -y nodejs"
check_command "npm" "sudo apt install -y npm"
check_command "python3" "sudo apt install -y python3"
check_command "pip3" "sudo apt install -y python3-pip"
check_command "pm2" "sudo npm install -g pm2"
check_command "nginx" "sudo apt install -y nginx"

# Proyekt papkasini yaratish
if [ ! -d "$PROJECT_DIR" ]; then
    echo -e "${YELLOW}📁 Proyekt papkasini yaratayapman...${NC}"
    sudo mkdir -p "$PROJECT_DIR"
    sudo chown $USER:$USER "$PROJECT_DIR"
fi

# Proyekt papkasiga o'tish
cd "$PROJECT_DIR" || exit

# Git pull (agar Git repository bo'lsa)
if [ -d ".git" ]; then
    echo -e "${YELLOW}🔄 Yangi kodlarni olyapman...${NC}"
    git pull origin main || git pull origin master
fi

# Logs papkasini yaratish
mkdir -p "$PROJECT_DIR/logs"

# ============================================
# BACKEND TAYYORLASH
# ============================================
echo -e "${YELLOW}🔧 Backend tayyorlanmoqda...${NC}"

cd "$BACKEND_DIR"

# Virtual environment
if [ ! -d "venv" ]; then
    echo -e "${YELLOW}🐍 Virtual environment yaratilmoqda...${NC}"
    python3 -m venv venv
fi

source venv/bin/activate

# Dependencies
echo -e "${YELLOW}📦 Dependencies o'rnatilmoqda...${NC}"
pip install --upgrade pip
if [ -f "requirements.txt" ]; then
    pip install -r requirements.txt
elif [ -f "requirements-simple.txt" ]; then
    pip install -r requirements-simple.txt
fi
pip install gunicorn psycopg2-binary || true

# Environment variables tekshirish
if [ ! -f ".env" ]; then
    echo -e "${YELLOW}⚙️  .env faylini yaratish kerak!${NC}"
    echo "Quyidagi ma'lumotlarni kiriting:"
    read -p "SECRET_KEY: " SECRET_KEY
    read -p "ALLOWED_HOSTS (vergul bilan ajratilgan): " ALLOWED_HOSTS
    read -p "DEBUG (True/False): " DEBUG
    
    cat > .env << EOF
SECRET_KEY=$SECRET_KEY
DEBUG=$DEBUG
ALLOWED_HOSTS=$ALLOWED_HOSTS
DATABASE_URL=sqlite:///db.sqlite3
CORS_ALLOWED_ORIGINS=http://localhost:3001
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

cd "$FRONTEND_DIR"

# Dependencies
echo -e "${YELLOW}📦 Dependencies o'rnatilmoqda...${NC}"
npm install

# Environment variables tekshirish
if [ ! -f ".env.local" ]; then
    echo -e "${YELLOW}⚙️  .env.local faylini yaratish kerak!${NC}"
    read -p "API URL (masalan: http://localhost:8001/api): " API_URL
    
    cat > .env.local << EOF
NEXT_PUBLIC_API_URL=$API_URL
NODE_ENV=production
PORT=3001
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

cd "$PROJECT_DIR"

cat > ecosystem.config.js << 'EOF'
module.exports = {
  apps: [
    {
      name: 'skillswap-backend',
      cwd: '/var/www/skillswap/backend',
      script: 'venv/bin/gunicorn',
      args: 'skillswap.wsgi:application --bind 127.0.0.1:8001 --workers 3 --timeout 120',
      interpreter: 'none',
      env: {
        DJANGO_SETTINGS_MODULE: 'skillswap.settings',
        PYTHONPATH: '/var/www/skillswap/backend',
      },
      error_file: '/var/www/skillswap/logs/backend-error.log',
      out_file: '/var/www/skillswap/logs/backend-out.log',
      log_date_format: 'YYYY-MM-DD HH:mm:ss Z',
      merge_logs: true,
      autorestart: true,
      watch: false,
      max_memory_restart: '500M',
    },
    {
      name: 'skillswap-frontend',
      cwd: '/var/www/skillswap/frontend',
      script: 'npm',
      args: 'start',
      env: {
        NODE_ENV: 'production',
        PORT: 3001,
      },
      error_file: '/var/www/skillswap/logs/frontend-error.log',
      out_file: '/var/www/skillswap/logs/frontend-out.log',
      log_date_format: 'YYYY-MM-DD HH:mm:ss Z',
      merge_logs: true,
      autorestart: true,
      watch: false,
      max_memory_restart: '500M',
    },
  ],
};
EOF

# PM2 ni ishga tushirish
echo -e "${YELLOW}🚀 PM2 bilan ishga tushirilmoqda...${NC}"
pm2 delete skillswap-backend skillswap-frontend 2>/dev/null || true
pm2 start ecosystem.config.js
pm2 save

# ============================================
# NGINX KONFIGURATSIYASI
# ============================================
echo -e "${YELLOW}🌐 Nginx konfiguratsiyasi yaratilmoqda...${NC}"

read -p "Domain nomi yoki IP manzil (masalan: example.com yoki 192.168.1.1): " DOMAIN

sudo tee /etc/nginx/sites-available/skillswap > /dev/null << EOF
upstream skillswap_backend {
    server 127.0.0.1:8001;
    keepalive 64;
}

upstream skillswap_frontend {
    server 127.0.0.1:3001;
    keepalive 64;
}

server {
    listen 80;
    server_name $DOMAIN;

    client_max_body_size 20M;

    location / {
        proxy_pass http://skillswap_frontend;
        proxy_http_version 1.1;
        proxy_set_header Upgrade \$http_upgrade;
        proxy_set_header Connection 'upgrade';
        proxy_set_header Host \$host;
        proxy_set_header X-Real-IP \$remote_addr;
        proxy_set_header X-Forwarded-For \$proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto \$scheme;
        proxy_cache_bypass \$http_upgrade;
        proxy_read_timeout 300s;
        proxy_connect_timeout 75s;
    }

    location /api/ {
        proxy_pass http://skillswap_backend;
        proxy_set_header Host \$host;
        proxy_set_header X-Real-IP \$remote_addr;
        proxy_set_header X-Forwarded-For \$proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto \$scheme;
        proxy_read_timeout 300s;
        proxy_connect_timeout 75s;
    }

    location /admin/ {
        proxy_pass http://skillswap_backend;
        proxy_set_header Host \$host;
        proxy_set_header X-Real-IP \$remote_addr;
        proxy_set_header X-Forwarded-For \$proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto \$scheme;
    }

    location /static/ {
        alias $BACKEND_DIR/staticfiles/;
        expires 30d;
        add_header Cache-Control "public, immutable";
    }

    location /media/ {
        alias $BACKEND_DIR/media/;
        expires 30d;
        add_header Cache-Control "public, immutable";
    }

    add_header X-Frame-Options "SAMEORIGIN" always;
    add_header X-Content-Type-Options "nosniff" always;
    add_header X-XSS-Protection "1; mode=block" always;
}
EOF

# Symbolic link
sudo ln -sf /etc/nginx/sites-available/skillswap /etc/nginx/sites-enabled/

# Nginx test
echo -e "${YELLOW}🧪 Nginx konfiguratsiyasini tekshiryapman...${NC}"
sudo nginx -t

# Nginx restart
echo -e "${YELLOW}🔄 Nginx qayta ishga tushirilmoqda...${NC}"
sudo systemctl restart nginx

# ============================================
# YAKUNIY TEKSHIRUVLAR
# ============================================
echo -e "${GREEN}✅ Deployment yakunlandi!${NC}"
echo ""
echo -e "${YELLOW}📊 PM2 Status:${NC}"
pm2 status

echo ""
echo -e "${YELLOW}🌐 Test qiling:${NC}"
echo "Frontend: http://$DOMAIN"
echo "Backend API: http://$DOMAIN/api/"
echo "Admin: http://$DOMAIN/admin/"

echo ""
echo -e "${GREEN}🎉 Tayyor! Proyekt ishlayapti!${NC}"

