# 🚀 VPS SERVERGA DEPLOYMENT QO'LLANMASI

Bu qo'llanma SkillSwap proyektini VPS serverga deploy qilish uchun to'liq ko'rsatmalarni o'z ichiga oladi.

---

## 📋 TALABLAR

- VPS server (Ubuntu 20.04+ yoki Debian 11+)
- Root yoki sudo huquqlari
- Git o'rnatilgan
- Node.js 18+ va npm
- Python 3.11+
- Nginx
- PM2 (process manager)

---

## 🔧 1-QADAM: SERVERGA ULASH VA TAYYORLASH

### 1.1. Serverga SSH orqali ulaning:

```bash
ssh root@your-server-ip
# yoki
ssh username@your-server-ip
```

### 1.2. Sistemani yangilang:

```bash
sudo apt update && sudo apt upgrade -y
```

### 1.3. Kerakli dasturlarni o'rnating:

```bash
# Node.js va npm
curl -fsSL https://deb.nodesource.com/setup_18.x | sudo -E bash -
sudo apt install -y nodejs

# Python va pip
sudo apt install -y python3 python3-pip python3-venv

# Nginx
sudo apt install -y nginx

# PM2 (process manager)
sudo npm install -g pm2

# Git (agar yo'q bo'lsa)
sudo apt install -y git

# PostgreSQL (agar kerak bo'lsa)
sudo apt install -y postgresql postgresql-contrib

# Build tools
sudo apt install -y build-essential libpq-dev
```

---

## 📁 2-QADAM: PROYEKTNI SERVERGA YUKLASH

### 2.1. Proyekt papkasini yarating:

```bash
# Proyektlar uchun umumiy papka
sudo mkdir -p /var/www
cd /var/www

# SkillSwap proyekti uchun papka
sudo mkdir -p skillswap
sudo chown $USER:$USER skillswap
cd skillswap
```

### 2.2. Proyektni Git orqali klon qiling:

```bash
# Agar GitHub'da bo'lsa
git clone https://github.com/yourusername/skillswap.git .

# Yoki proyektni zip sifatida yuklab, serverga ko'chiring
# scp -r /local/path/to/skillswap root@your-server-ip:/var/www/skillswap
```

### 2.3. Proyekt strukturasini tekshiring:

```bash
ls -la
# Quyidagilar ko'rinishi kerak:
# - backend/
# - frontend/
# - package.json
# - start.sh
```

---

## ⚙️ 3-QADAM: BACKEND TAYYORLASH

### 3.1. Backend papkasiga kiring:

```bash
cd /var/www/skillswap/backend
```

### 3.2. Virtual environment yarating:

```bash
python3 -m venv venv
source venv/bin/activate
```

### 3.3. Dependencies o'rnating:

```bash
pip install --upgrade pip
pip install -r requirements.txt
# Yoki agar requirements-simple.txt bo'lsa:
pip install -r requirements-simple.txt
pip install gunicorn psycopg2-binary
```

### 3.4. Environment variables faylini yarating:

```bash
nano .env
```

Quyidagilarni qo'shing:

```env
# Django Settings
SECRET_KEY=your-super-secret-key-here-change-this-in-production
DEBUG=False
ALLOWED_HOSTS=your-domain.com,www.your-domain.com,your-server-ip

# Database (SQLite yoki PostgreSQL)
# SQLite uchun (oddiy):
DATABASE_URL=sqlite:///db.sqlite3

# PostgreSQL uchun:
# DATABASE_URL=postgresql://username:password@localhost:5432/skillswap_db

# CORS Settings
CORS_ALLOWED_ORIGINS=http://localhost:3001,https://your-domain.com

# JWT Settings
JWT_SECRET_KEY=your-jwt-secret-key
JWT_ALGORITHM=HS256

# Static Files
STATIC_ROOT=/var/www/skillswap/backend/staticfiles
MEDIA_ROOT=/var/www/skillswap/backend/media
```

### 3.5. Database migrations qiling:

```bash
python manage.py migrate
```

### 3.6. Superuser yarating (admin uchun):

```bash
python manage.py createsuperuser
```

### 3.7. Static fileslarni yig'ing:

```bash
python manage.py collectstatic --noinput
```

---

## 🎨 4-QADAM: FRONTEND TAYYORLASH

### 4.1. Frontend papkasiga kiring:

```bash
cd /var/www/skillswap/frontend
```

### 4.2. Dependencies o'rnating:

```bash
npm install
```

### 4.3. Environment variables faylini yarating:

```bash
nano .env.local
```

Quyidagilarni qo'shing:

```env
# API URL
NEXT_PUBLIC_API_URL=http://localhost:8001/api
# Yoki production uchun:
# NEXT_PUBLIC_API_URL=https://your-domain.com/api

# WebSocket URL (agar kerak bo'lsa)
NEXT_PUBLIC_WS_URL=ws://localhost:8001/ws
# Yoki production uchun:
# NEXT_PUBLIC_WS_URL=wss://your-domain.com/ws

# Environment
NODE_ENV=production
```

### 4.4. Frontendni build qiling:

```bash
npm run build
```

---

## 🔄 5-QADAM: PM2 BILAN PROCESS MANAGEMENT

### 5.1. PM2 ecosystem faylini yarating:

```bash
cd /var/www/skillswap
nano ecosystem.config.js
```

Quyidagi konfiguratsiyani qo'shing:

```javascript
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
```

### 5.2. Logs papkasini yarating:

```bash
mkdir -p /var/www/skillswap/logs
```

### 5.3. PM2 bilan ishga tushiring:

```bash
cd /var/www/skillswap
pm2 start ecosystem.config.js
pm2 save
pm2 startup
# Chiqgan buyruqni nusxalab, ishga tushiring
```

---

## 🌐 6-QADAM: NGINX KONFIGURATSIYASI

### 6.1. Nginx konfiguratsiya faylini yarating:

```bash
sudo nano /etc/nginx/sites-available/skillswap
```

Quyidagi konfiguratsiyani qo'shing:

```nginx
# SkillSwap Nginx Configuration
# Bu konfiguratsiya boshqa proyektlarga xalaqit qilmaydi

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
    server_name your-domain.com www.your-domain.com;
    # Yoki IP uchun:
    # server_name your-server-ip;

    client_max_body_size 20M;

    # Frontend (Next.js)
    location / {
        proxy_pass http://skillswap_frontend;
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

    # Backend API
    location /api/ {
        proxy_pass http://skillswap_backend;
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
        proxy_read_timeout 300s;
        proxy_connect_timeout 75s;
    }

    # Django Admin
    location /admin/ {
        proxy_pass http://skillswap_backend;
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
    }

    # Static files
    location /static/ {
        alias /var/www/skillswap/backend/staticfiles/;
        expires 30d;
        add_header Cache-Control "public, immutable";
    }

    # Media files
    location /media/ {
        alias /var/www/skillswap/backend/media/;
        expires 30d;
        add_header Cache-Control "public, immutable";
    }

    # Security headers
    add_header X-Frame-Options "SAMEORIGIN" always;
    add_header X-Content-Type-Options "nosniff" always;
    add_header X-XSS-Protection "1; mode=block" always;
}
```

### 6.2. Symbolic link yarating:

```bash
sudo ln -s /etc/nginx/sites-available/skillswap /etc/nginx/sites-enabled/
```

### 6.3. Nginx konfiguratsiyasini tekshiring:

```bash
sudo nginx -t
```

### 6.4. Nginxni qayta ishga tushiring:

```bash
sudo systemctl restart nginx
sudo systemctl enable nginx
```

---

## 🔒 7-QADAM: SSL SERTIFIKAT (HTTPS)

### 7.1. Certbot o'rnating:

```bash
sudo apt install -y certbot python3-certbot-nginx
```

### 7.2. SSL sertifikat oling:

```bash
sudo certbot --nginx -d your-domain.com -d www.your-domain.com
```

### 7.3. Avtomatik yangilanishni tekshiring:

```bash
sudo certbot renew --dry-run
```

---

## ✅ 8-QADAM: TEST QILISH

### 8.1. PM2 statusini tekshiring:

```bash
pm2 status
pm2 logs
```

### 8.2. Portlarni tekshiring:

```bash
# Backend port
curl http://localhost:8001/api/

# Frontend port
curl http://localhost:3001/
```

### 8.3. Nginx orqali test qiling:

```bash
curl http://your-domain.com/
curl http://your-domain.com/api/
```

---

## 🔄 9-QADAM: YANGILASH VA MAINTENANCE

### 9.1. Proyektni yangilash:

```bash
cd /var/www/skillswap

# Yangi kodlarni olish
git pull origin main

# Backend yangilash
cd backend
source venv/bin/activate
pip install -r requirements.txt
python manage.py migrate
python manage.py collectstatic --noinput
deactivate

# Frontend yangilash
cd ../frontend
npm install
npm run build

# PM2 ni qayta ishga tushirish
cd ..
pm2 restart all
```

### 9.2. Loglarni ko'rish:

```bash
# PM2 loglar
pm2 logs

# Nginx loglar
sudo tail -f /var/log/nginx/error.log
sudo tail -f /var/log/nginx/access.log

# Backend loglar
tail -f /var/www/skillswap/logs/backend-error.log
tail -f /var/www/skillswap/logs/backend-out.log

# Frontend loglar
tail -f /var/www/skillswap/logs/frontend-error.log
tail -f /var/www/skillswap/logs/frontend-out.log
```

---

## 🛠️ 10-QADAM: MUAMMOLARNI HAL QILISH

### 10.1. Agar 502 error bo'lsa:

```bash
# PM2 statusini tekshiring
pm2 status

# Agar process to'xtagan bo'lsa
pm2 restart all

# Portlarni tekshiring
netstat -tulpn | grep :8001
netstat -tulpn | grep :3001
```

### 10.2. Agar port band bo'lsa:

```bash
# Qaysi process portni ishlatayotganini toping
sudo lsof -i :8001
sudo lsof -i :3001

# Processni to'xtating
sudo kill -9 PID
```

### 10.3. Nginx xatolarini tekshirish:

```bash
sudo nginx -t
sudo tail -f /var/log/nginx/error.log
```

---

## 📝 MUHIM ESKATUVLAR

1. **Portlar**: 
   - Frontend: `3001` (boshqa proyektga xalaqit qilmaydi)
   - Backend: `8001` (boshqa proyektga xalaqit qilmaydi)

2. **Firewall**: Agar firewall o'rnatilgan bo'lsa:
   ```bash
   sudo ufw allow 80/tcp
   sudo ufw allow 443/tcp
   sudo ufw allow 22/tcp
   ```

3. **Database**: Agar PostgreSQL ishlatayotgan bo'lsangiz:
   ```bash
   sudo -u postgres psql
   CREATE DATABASE skillswap_db;
   CREATE USER skillswap_user WITH PASSWORD 'your_password';
   GRANT ALL PRIVILEGES ON DATABASE skillswap_db TO skillswap_user;
   ```

4. **Permissions**: Fayl huquqlarini tekshiring:
   ```bash
   sudo chown -R $USER:$USER /var/www/skillswap
   sudo chmod -R 755 /var/www/skillswap
   ```

---

## 🎉 TAYYOR!

Endi proyekt serverda ishlayapti va boshqa proyektlarga xalaqit qilmaydi!

**URL**: `http://your-domain.com` yoki `http://your-server-ip`

---

## 📞 YORDAM

Agar muammo bo'lsa:
1. PM2 loglarini tekshiring: `pm2 logs`
2. Nginx loglarini tekshiring: `sudo tail -f /var/log/nginx/error.log`
3. Backend loglarini tekshiring: `tail -f /var/www/skillswap/logs/backend-error.log`

