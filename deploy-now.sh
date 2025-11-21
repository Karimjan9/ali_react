#!/bin/bash

# SkillSwap Deployment Script - Serverga to'g'ridan-to'g'ri deploy qilish
# Server: baxadev@176.96.241.174
# Parol: Bahriddin0121

set -e

SERVER_USER="baxadev"
SERVER_IP="176.96.241.174"
SERVER_HOST="${SERVER_USER}@${SERVER_IP}"
PASSWORD="Bahriddin0121"
PROJECT_DIR="/Users/macbookpro/Desktop/skillswap"
REMOTE_DIR="~/skillswap"

echo "🚀 SkillSwap Deployment Script"
echo "================================"
echo "Server: $SERVER_HOST"
echo ""

# SSH key yaratish (agar yo'q bo'lsa)
if [ ! -f ~/.ssh/id_rsa ]; then
    echo "📝 SSH key yaratilmoqda..."
    ssh-keygen -t rsa -b 4096 -f ~/.ssh/id_rsa -N "" -q
fi

# SSH key ni serverga yuborish
echo "🔑 SSH key ni serverga yuborayapman..."
sshpass -p "$PASSWORD" ssh-copy-id -o StrictHostKeyChecking=no $SERVER_HOST 2>/dev/null || {
    echo "⚠️  SSH key yuborishda muammo. Parol bilan davom etamiz..."
}

# Proyektni serverga yuklash
echo "📤 Proyektni serverga yuklayapman..."
sshpass -p "$PASSWORD" rsync -avz --exclude 'node_modules' --exclude '.next' --exclude 'venv' --exclude '__pycache__' --exclude '*.pyc' --exclude '.git' \
  $PROJECT_DIR/ $SERVER_HOST:$REMOTE_DIR/ || {
    echo "❌ Yuklashda muammo. Qo'lda yuklash kerak bo'lishi mumkin."
    exit 1
}

echo "✅ Proyekt yuklandi"

# Serverda deployment scriptni ishga tushirish
echo "🔧 Serverda deployment jarayonini boshlayapman..."

sshpass -p "$PASSWORD" ssh -o StrictHostKeyChecking=no $SERVER_HOST << 'ENDSSH'
set -e

PROJECT_DIR="$HOME/skillswap"
BACKEND_DIR="$PROJECT_DIR/backend"
FRONTEND_DIR="$PROJECT_DIR/frontend"
FRONTEND_PORT=3001
BACKEND_PORT=8001

echo "📋 Deployment boshlanmoqda..."

# Logs papkasini yaratish
mkdir -p $PROJECT_DIR/logs

# ============================================
# BACKEND TAYYORLASH
# ============================================
echo "🔧 Backend tayyorlanmoqda..."

cd $BACKEND_DIR

# Virtual environment
if [ ! -d "venv" ]; then
    echo "🐍 Virtual environment yaratilmoqda..."
    python3 -m venv venv
fi

source venv/bin/activate

# Dependencies
echo "📦 Dependencies o'rnatilmoqda..."
pip install --upgrade pip setuptools wheel --quiet

# Install core packages first
echo "📦 Core packages o'rnatilmoqda..."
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
    echo "📦 Qolgan paketlar o'rnatilmoqda..."
    pip install -r requirements-simple.txt --quiet 2>/dev/null || echo "⚠️  Ba'zi paketlar o'rnatilmadi, lekin davom etilmoqda..."
fi

# Environment variables tekshirish
if [ ! -f ".env" ]; then
    echo "⚙️  .env faylini yaratish kerak!"
    SECRET_KEY=$(openssl rand -hex 32 2>/dev/null || python3 -c "import secrets; print(secrets.token_hex(32))" 2>/dev/null || echo "change-this-secret-key-$(date +%s)")
    cat > .env << EOF
SECRET_KEY=$SECRET_KEY
DEBUG=False
ALLOWED_HOSTS=swapskil.com,www.swapskil.com,176.96.241.174,localhost,127.0.0.1
DATABASE_URL=sqlite:///db.sqlite3
CORS_ALLOWED_ORIGINS=https://swapskil.com,https://www.swapskil.com,http://localhost:$FRONTEND_PORT,http://176.96.241.174:8080,http://176.96.241.174:$FRONTEND_PORT
STATIC_ROOT=$BACKEND_DIR/staticfiles
MEDIA_ROOT=$BACKEND_DIR/media
EOF
    echo "✅ .env fayli yaratildi"
fi

# Migrations
echo "🗄️  Database migrations bajarilmoqda..."
python manage.py migrate --noinput || python manage.py migrate

# Static files
echo "📁 Static files yig'ilmoqda..."
python manage.py collectstatic --noinput || true

deactivate

# ============================================
# FRONTEND TAYYORLASH
# ============================================
echo "🎨 Frontend tayyorlanmoqda..."

cd $FRONTEND_DIR

# Dependencies
echo "📦 Dependencies o'rnatilmoqda..."
npm install --silent

# Environment variables tekshirish
if [ ! -f ".env.local" ]; then
    echo "⚙️  .env.local faylini yaratish kerak!"
    cat > .env.local << EOF
NEXT_PUBLIC_API_URL=https://swapskil.com/api
NODE_ENV=production
PORT=$FRONTEND_PORT
EOF
    echo "✅ .env.local fayli yaratildi"
fi

# Build
echo "🏗️  Frontend build qilinmoqda..."
npm run build

# ============================================
# PM2 KONFIGURATSIYASI
# ============================================
echo "🔄 PM2 konfiguratsiyasi yaratilmoqda..."

cd $PROJECT_DIR

cat > ecosystem.config.js << 'PM2EOF'
module.exports = {
  apps: [
    {
      name: 'skillswap-backend',
      cwd: '/var/www/skillswap/backend',
      script: 'venv/bin/gunicorn',
      args: 'skillswap.wsgi:application --config gunicorn.conf.py',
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
PM2EOF

# Systemd service yaratish
echo "🔧 Systemd service yaratilmoqda..."
sudo tee /etc/systemd/system/swapskil-backend.service > /dev/null << SERVICEEOF
[Unit]
Description=Swapskil Backend Gunicorn Service
After=network.target

[Service]
User=baxadev
Group=baxadev
WorkingDirectory=/home/baxadev/skillswap/backend
Environment="PATH=/home/baxadev/skillswap/backend/venv/bin"
ExecStart=/home/baxadev/skillswap/backend/venv/bin/gunicorn \
    --config gunicorn.conf.py \
    skillswap.wsgi:application
Restart=always
RestartSec=3
StandardOutput=append:/home/baxadev/skillswap/logs/gunicorn-service.log
StandardError=append:/home/baxadev/skillswap/logs/gunicorn-service-error.log

[Install]
WantedBy=multi-user.target
SERVICEEOF

# Systemd service ni reload va enable qilish
sudo systemctl daemon-reload
sudo systemctl enable swapskil-backend.service
sudo systemctl restart swapskil-backend.service

# PM2 ni ishga tushirish (frontend uchun)
echo "🚀 PM2 bilan frontend ishga tushirilmoqda..."
pm2 delete skillswap-frontend 2>/dev/null || true
pm2 start ecosystem.config.js --only skillswap-frontend || pm2 start ecosystem.config.js
pm2 save

# ============================================
# NGINX KONFIGURATSIYASI
# ============================================
echo "🌐 Nginx konfiguratsiyasi yaratilmoqda..."

sudo tee /etc/nginx/sites-available/swapskil > /dev/null << 'NGINXEOF'
upstream swapskil_backend {
    server 127.0.0.1:8001;
    keepalive 64;
}

upstream swapskil_frontend {
    server 127.0.0.1:3001;
    keepalive 64;
}

# HTTP server - redirect to HTTPS
server {
    listen 80;
    listen [::]:80;
    server_name swapskil.com www.swapskil.com 176.96.241.174:8080;
    
    # Let's Encrypt verification
    location /.well-known/acme-challenge/ {
        root /var/www/certbot;
    }
    
    # Redirect to HTTPS
    location / {
        return 301 https://$host$request_uri;
    }
}

# HTTPS server
server {
    listen 443 ssl http2;
    listen [::]:443 ssl http2;
    server_name swapskil.com www.swapskil.com;
    
    # SSL certificates (will be created by certbot)
    ssl_certificate /etc/letsencrypt/live/swapskil.com/fullchain.pem;
    ssl_certificate_key /etc/letsencrypt/live/swapskil.com/privkey.pem;
    
    # SSL configuration
    ssl_protocols TLSv1.2 TLSv1.3;
    ssl_ciphers HIGH:!aNULL:!MD5;
    ssl_prefer_server_ciphers on;
    ssl_session_cache shared:SSL:10m;
    ssl_session_timeout 10m;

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
NGINXEOF

# Symbolic link
sudo ln -sf /etc/nginx/sites-available/swapskil /etc/nginx/sites-enabled/

# Firewall'da portlar ochish
sudo ufw allow 80/tcp 2>/dev/null || echo "Port 80 already configured"
sudo ufw allow 443/tcp 2>/dev/null || echo "Port 443 already configured"
sudo ufw allow 8080/tcp 2>/dev/null || echo "Port 8080 already configured"

# Certbot o'rnatish (agar yo'q bo'lsa)
if ! command -v certbot &> /dev/null; then
    echo "📦 Certbot o'rnatilmoqda..."
    sudo apt-get update -qq
    sudo apt-get install -y certbot python3-certbot-nginx -qq
fi

# Certbot uchun papka yaratish
sudo mkdir -p /var/www/certbot

# Nginx test
echo "🧪 Nginx konfiguratsiyasini tekshiryapman..."
sudo nginx -t

# Nginx restart
echo "🔄 Nginx qayta ishga tushirilmoqda..."
sudo systemctl restart nginx

# SSL sertifikat olish (agar domain ulangan bo'lsa)
echo "🔒 SSL sertifikat olish..."
if [ -n "$(dig +short swapskil.com @8.8.8.8 | grep 176.96.241.174)" ] || [ -n "$(dig +short www.swapskil.com @8.8.8.8 | grep 176.96.241.174)" ]; then
    echo "✅ Domain IP ga ulangan. SSL sertifikat olinmoqda..."
    sudo certbot --nginx -d swapskil.com -d www.swapskil.com --non-interactive --agree-tos --email admin@swapskil.com --redirect || echo "⚠️  SSL sertifikat olishda muammo. Domain DNS ni tekshiring."
else
    echo "⚠️  Domain hali IP ga ulanmagan. SSL sertifikat olish uchun DNS ni sozlang."
    echo "📋 DNS sozlamalari:"
    echo "   A record: swapskil.com -> 176.96.241.174"
    echo "   A record: www.swapskil.com -> 176.96.241.174"
fi

echo "✅ Deployment yakunlandi!"
echo ""
echo "📊 Systemd Service Status:"
sudo systemctl status swapskil-backend.service --no-pager -l || true

echo ""
echo "📊 PM2 Status (Frontend):"
pm2 status

echo ""
echo "🎉 Tayyor! Proyekt ishlayapti!"
echo ""
echo "🌐 Domain URL:"
echo "   https://swapskil.com"
echo "   https://www.swapskil.com"
echo ""
echo "🌐 IP URL (fallback):"
echo "   http://176.96.241.174:8080"
echo ""
echo "🔗 API Endpoints:"
echo "   https://swapskil.com/api/"
echo "   https://swapskil.com/admin/"

ENDSSH

echo ""
echo "✅ Deployment muvaffaqiyatli yakunlandi!"
echo ""
echo "🌐 Test qiling:"
echo "Frontend: http://176.96.241.174:8080"
echo "Backend API: http://176.96.241.174:8080/api/"
echo "Admin: http://176.96.241.174:8080/admin/"

