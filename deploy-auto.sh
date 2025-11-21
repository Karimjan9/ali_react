#!/usr/bin/expect -f

# SkillSwap Auto Deployment Script
# Bu script parolni avtomatik kiritadi va deployment qiladi

set timeout 300
set server_user "baxadev"
set server_ip "176.96.241.174"
set server_host "${server_user}@${server_ip}"
set password "Bahriddin0121"
set project_dir "/Users/macbookpro/Desktop/skillswap"

puts "🚀 SkillSwap Auto Deployment Script"
puts "===================================="
puts "Server: $server_host"
puts ""

# Proyektni serverga yuklash
puts "📤 Proyektni serverga yuklayapman..."
spawn rsync -avz --exclude 'node_modules' --exclude '.next' --exclude 'venv' --exclude '__pycache__' --exclude '*.pyc' --exclude '.git' $project_dir/ $server_host:/var/www/skillswap/

expect {
    "password:" {
        send "$password\r"
        exp_continue
    }
    "yes/no" {
        send "yes\r"
        exp_continue
    }
    eof
}

puts "✅ Proyekt yuklandi"
puts ""

# Serverda deployment scriptni ishga tushirish
puts "🔧 Serverda deployment jarayonini boshlayapman..."
spawn ssh -o StrictHostKeyChecking=no $server_host

expect {
    "password:" {
        send "$password\r"
    }
    "yes/no" {
        send "yes\r"
        expect "password:"
        send "$password\r"
    }
}

expect "$ "
send "cd /var/www/skillswap && bash -c 'source <(cat << \"EOFSCRIPT\"
set -e

PROJECT_DIR=\"/var/www/skillswap\"
BACKEND_DIR=\"\$PROJECT_DIR/backend\"
FRONTEND_DIR=\"\$PROJECT_DIR/frontend\"
FRONTEND_PORT=3001
BACKEND_PORT=8001

echo \"📋 Deployment boshlanmoqda...\"

# Logs papkasini yaratish
mkdir -p \$PROJECT_DIR/logs

# ============================================
# BACKEND TAYYORLASH
# ============================================
echo \"🔧 Backend tayyorlanmoqda...\"

cd \$BACKEND_DIR

# Virtual environment
if [ ! -d \"venv\" ]; then
    echo \"🐍 Virtual environment yaratilmoqda...\"
    python3 -m venv venv
fi

source venv/bin/activate

# Dependencies
echo \"📦 Dependencies o'\''rnatilmoqda...\"
pip install --upgrade pip --quiet
if [ -f \"requirements.txt\" ]; then
    pip install -r requirements.txt --quiet
elif [ -f \"requirements-simple.txt\" ]; then
    pip install -r requirements-simple.txt --quiet
fi
pip install gunicorn psycopg2-binary --quiet || true

# Environment variables tekshirish
if [ ! -f \".env\" ]; then
    echo \"⚙️  .env faylini yaratish kerak!\"
    SECRET_KEY=\$(openssl rand -hex 32 2>/dev/null || python3 -c \"import secrets; print(secrets.token_hex(32))\" 2>/dev/null || echo \"change-this-secret-key-$(date +%s)\")
    cat > .env << EOF
SECRET_KEY=\$SECRET_KEY
DEBUG=False
ALLOWED_HOSTS=176.96.241.174,localhost,127.0.0.1
DATABASE_URL=sqlite:///db.sqlite3
CORS_ALLOWED_ORIGINS=http://localhost:\$FRONTEND_PORT,http://176.96.241.174:\$FRONTEND_PORT
STATIC_ROOT=\$BACKEND_DIR/staticfiles
MEDIA_ROOT=\$BACKEND_DIR/media
EOF
    echo \"✅ .env fayli yaratildi\"
fi

# Migrations
echo \"🗄️  Database migrations bajarilmoqda...\"
python manage.py migrate --noinput || python manage.py migrate

# Static files
echo \"📁 Static files yig'\''ilmoqda...\"
python manage.py collectstatic --noinput || true

deactivate

# ============================================
# FRONTEND TAYYORLASH
# ============================================
echo \"🎨 Frontend tayyorlanmoqda...\"

cd \$FRONTEND_DIR

# Dependencies
echo \"📦 Dependencies o'\''rnatilmoqda...\"
npm install --silent

# Environment variables tekshirish
if [ ! -f \".env.local\" ]; then
    echo \"⚙️  .env.local faylini yaratish kerak!\"
    cat > .env.local << EOF
NEXT_PUBLIC_API_URL=http://176.96.241.174:\$BACKEND_PORT/api
NODE_ENV=production
PORT=\$FRONTEND_PORT
EOF
    echo \"✅ .env.local fayli yaratildi\"
fi

# Build
echo \"🏗️  Frontend build qilinmoqda...\"
npm run build

# ============================================
# PM2 KONFIGURATSIYASI
# ============================================
echo \"🔄 PM2 konfiguratsiyasi yaratilmoqda...\"

cd \$PROJECT_DIR

cat > ecosystem.config.js << PM2EOF
module.exports = {
  apps: [
    {
      name: '\''skillswap-backend'\'',
      cwd: '\''\$BACKEND_DIR'\'',
      script: '\''venv/bin/gunicorn'\'',
      args: '\''skillswap.wsgi:application --bind 127.0.0.1:\$BACKEND_PORT --workers 3 --timeout 120'\'',
      interpreter: '\''none'\'',
      env: {
        DJANGO_SETTINGS_MODULE: '\''skillswap.settings'\'',
        PYTHONPATH: '\''\$BACKEND_DIR'\'',
      },
      error_file: '\''\$PROJECT_DIR/logs/backend-error.log'\'',
      out_file: '\''\$PROJECT_DIR/logs/backend-out.log'\'',
      log_date_format: '\''YYYY-MM-DD HH:mm:ss Z'\'',
      merge_logs: true,
      autorestart: true,
      watch: false,
      max_memory_restart: '\''500M'\'',
    },
    {
      name: '\''skillswap-frontend'\'',
      cwd: '\''\$FRONTEND_DIR'\'',
      script: '\''npm'\'',
      args: '\''start'\'',
      env: {
        NODE_ENV: '\''production'\'',
        PORT: \$FRONTEND_PORT,
      },
      error_file: '\''\$PROJECT_DIR/logs/frontend-error.log'\'',
      out_file: '\''\$PROJECT_DIR/logs/frontend-out.log'\'',
      log_date_format: '\''YYYY-MM-DD HH:mm:ss Z'\'',
      merge_logs: true,
      autorestart: true,
      watch: false,
      max_memory_restart: '\''500M'\'',
    },
  ],
};
PM2EOF

# PM2 ni ishga tushirish
echo \"🚀 PM2 bilan ishga tushirilmoqda...\"
pm2 delete skillswap-backend skillswap-frontend 2>/dev/null || true
pm2 start ecosystem.config.js
pm2 save

# ============================================
# NGINX KONFIGURATSIYASI
# ============================================
echo \"🌐 Nginx konfiguratsiyasi yaratilmoqda...\"

sudo tee /etc/nginx/sites-available/skillswap > /dev/null << NGINXEOF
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
    server_name 176.96.241.174 skillswap.local;

    client_max_body_size 20M;

    location / {
        proxy_pass http://skillswap_frontend;
        proxy_http_version 1.1;
        proxy_set_header Upgrade \\\$http_upgrade;
        proxy_set_header Connection '\''upgrade'\'';
        proxy_set_header Host \\\$host;
        proxy_set_header X-Real-IP \\\$remote_addr;
        proxy_set_header X-Forwarded-For \\\$proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto \\\$scheme;
        proxy_cache_bypass \\\$http_upgrade;
        proxy_read_timeout 300s;
        proxy_connect_timeout 75s;
    }

    location /api/ {
        proxy_pass http://skillswap_backend;
        proxy_set_header Host \\\$host;
        proxy_set_header X-Real-IP \\\$remote_addr;
        proxy_set_header X-Forwarded-For \\\$proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto \\\$scheme;
        proxy_read_timeout 300s;
        proxy_connect_timeout 75s;
    }

    location /admin/ {
        proxy_pass http://skillswap_backend;
        proxy_set_header Host \\\$host;
        proxy_set_header X-Real-IP \\\$remote_addr;
        proxy_set_header X-Forwarded-For \\\$proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto \\\$scheme;
    }

    location /static/ {
        alias /var/www/skillswap/backend/staticfiles/;
        expires 30d;
        add_header Cache-Control \"public, immutable\";
    }

    location /media/ {
        alias /var/www/skillswap/backend/media/;
        expires 30d;
        add_header Cache-Control \"public, immutable\";
    }

    add_header X-Frame-Options \"SAMEORIGIN\" always;
    add_header X-Content-Type-Options \"nosniff\" always;
    add_header X-XSS-Protection \"1; mode=block\" always;
}
NGINXEOF

# Symbolic link
sudo ln -sf /etc/nginx/sites-available/skillswap /etc/nginx/sites-enabled/

# Nginx test
echo \"🧪 Nginx konfiguratsiyasini tekshiryapman...\"
sudo nginx -t

# Nginx restart
echo \"🔄 Nginx qayta ishga tushirilmoqda...\"
sudo systemctl restart nginx

echo \"✅ Deployment yakunlandi!\"
echo \"\"
echo \"📊 PM2 Status:\"
pm2 status

echo \"\"
echo \"🎉 Tayyor! Proyekt ishlayapti!\"
echo \"Frontend: http://176.96.241.174:\$FRONTEND_PORT\"
echo \"Backend API: http://176.96.241.174:\$BACKEND_PORT/api/\"
echo \"Admin: http://176.96.241.174:\$BACKEND_PORT/admin/\"
EOFSCRIPT
)'\r"

expect {
    "password:" {
        send "$password\r"
        exp_continue
    }
    "sudo" {
        send "$password\r"
        exp_continue
    }
    "$ " {
        send "exit\r"
    }
    timeout {
        puts "Timeout!"
        exit 1
    }
}

expect eof

puts ""
puts "✅ Deployment muvaffaqiyatli yakunlandi!"
puts ""
puts "🌐 Test qiling:"
puts "Frontend: http://176.96.241.174"
puts "Backend API: http://176.96.241.174/api/"
puts "Admin: http://176.96.241.174/admin/"

