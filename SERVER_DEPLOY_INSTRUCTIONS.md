# 🚀 SERVERGA DEPLOYMENT QO'LLANMASI

**Server:** baxadev@176.96.241.174  
**Maqsad:** SkillSwap proyektini serverga deploy qilish va my_test saytiga xalaqit qilmaslik

---

## ⚡ TEZKOR USUL (Avtomatik)

### 1. Deployment scriptni ishga tushiring:

```bash
cd /Users/macbookpro/Desktop/skillswap
./deploy-to-server.sh
```

Script sizdan parol so'raydi. Server parolini kiriting.

---

## 📋 QADAM-BAQADAM USUL (Manual)

### 1-QADAM: SERVERGA ULASH

```bash
ssh baxadev@176.96.241.174
```

Parolni kiriting.

---

### 2-QADAM: KERAKLI DASTURLARNI O'RNATISH

```bash
# Sistemani yangilash
sudo apt update && sudo apt upgrade -y

# Node.js
curl -fsSL https://deb.nodesource.com/setup_18.x | sudo -E bash -
sudo apt install -y nodejs

# Python
sudo apt install -y python3 python3-pip python3-venv

# Nginx
sudo apt install -y nginx

# PM2
sudo npm install -g pm2

# Build tools
sudo apt install -y build-essential libpq-dev git
```

---

### 3-QADAM: PROYEKTNI SERVERGA YUKLASH

#### Lokal mashinadan (Mac):

```bash
cd /Users/macbookpro/Desktop/skillswap

# rsync orqali yuklash
rsync -avz --exclude 'node_modules' --exclude '.next' --exclude 'venv' --exclude '__pycache__' --exclude '*.pyc' --exclude '.git' \
  ./ baxadev@176.96.241.174:/var/www/skillswap/
```

Yoki Git orqali:

```bash
# Serverda
ssh baxadev@176.96.241.174
sudo mkdir -p /var/www/skillswap
sudo chown $USER:$USER /var/www/skillswap
cd /var/www/skillswap
git clone https://github.com/yourusername/skillswap.git .
```

---

### 4-QADAM: BACKEND TAYYORLASH

```bash
ssh baxadev@176.96.241.174
cd /var/www/skillswap/backend

# Virtual environment
python3 -m venv venv
source venv/bin/activate

# Dependencies
pip install --upgrade pip
pip install -r requirements.txt
# yoki
pip install -r requirements-simple.txt
pip install gunicorn psycopg2-binary

# Environment variables
nano .env
```

`.env` fayliga quyidagilarni qo'shing:

```env
SECRET_KEY=your-super-secret-key-here-change-this-min-50-characters
DEBUG=False
ALLOWED_HOSTS=176.96.241.174,localhost,127.0.0.1
DATABASE_URL=sqlite:///db.sqlite3
CORS_ALLOWED_ORIGINS=http://localhost:3001,http://176.96.241.174:3001
STATIC_ROOT=/var/www/skillswap/backend/staticfiles
MEDIA_ROOT=/var/www/skillswap/backend/media
```

```bash
# Migrations
python manage.py migrate

# Static files
python manage.py collectstatic --noinput

# Superuser yaratish (agar kerak bo'lsa)
python manage.py createsuperuser

deactivate
```

---

### 5-QADAM: FRONTEND TAYYORLASH

```bash
cd /var/www/skillswap/frontend

# Dependencies
npm install

# Environment variables
nano .env.local
```

`.env.local` fayliga quyidagilarni qo'shing:

```env
NEXT_PUBLIC_API_URL=http://176.96.241.174:8001/api
NODE_ENV=production
PORT=3001
```

```bash
# Build
npm run build
```

---

### 6-QADAM: PM2 KONFIGURATSIYASI

```bash
cd /var/www/skillswap

# Logs papkasini yaratish
mkdir -p logs

# ecosystem.config.js yaratish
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

```bash
# PM2 ni ishga tushirish
pm2 start ecosystem.config.js
pm2 save
pm2 startup
```

---

### 7-QADAM: NGINX KONFIGURATSIYASI

```bash
sudo nano /etc/nginx/sites-available/skillswap
```

Quyidagi konfiguratsiyani qo'shing:

```nginx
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
        proxy_pass http://skillswap_backend;
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
        proxy_read_timeout 300s;
        proxy_connect_timeout 75s;
    }

    location /admin/ {
        proxy_pass http://skillswap_backend;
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
```

```bash
# Symbolic link
sudo ln -s /etc/nginx/sites-available/skillswap /etc/nginx/sites-enabled/

# Nginx test
sudo nginx -t

# Nginx restart
sudo systemctl restart nginx
```

---

## ✅ MUHIM ESKATUVLAR

### **Portlar (my_test saytiga xalaqit qilmaydi):**
- **Frontend:** `3001` (my_test boshqa portda ishlaydi)
- **Backend:** `8001` (my_test boshqa portda ishlaydi)

### **PM2 Buyruqlar:**
```bash
pm2 status          # Status ko'rish
pm2 logs            # Loglarni ko'rish
pm2 restart all     # Qayta ishga tushirish
pm2 stop all        # To'xtatish
pm2 delete all      # O'chirish
```

### **Loglar:**
```bash
# PM2 loglar
pm2 logs

# Nginx loglar
sudo tail -f /var/log/nginx/error.log
sudo tail -f /var/log/nginx/access.log

# Backend loglar
tail -f /var/www/skillswap/logs/backend-error.log

# Frontend loglar
tail -f /var/www/skillswap/logs/frontend-error.log
```

---

## 🔄 YANGILASH

```bash
# Serverga ulash
ssh baxadev@176.96.241.174

# Proyektni yangilash
cd /var/www/skillswap
git pull  # yoki yangi kodlarni yuklash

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

---

## 🆘 MUAMMOLAR

### 502 Error:
```bash
pm2 restart all
sudo systemctl restart nginx
```

### Port band:
```bash
sudo lsof -i :8001
sudo lsof -i :3001
sudo kill -9 PID
```

### Nginx xatolari:
```bash
sudo nginx -t
sudo tail -f /var/log/nginx/error.log
```

---

## 🎉 TAYYOR!

Proyekt endi ishlayapti va my_test saytiga xalaqit qilmaydi!

**URL:** `http://176.96.241.174`

---

## 📞 YORDAM

Agar muammo bo'lsa:
1. PM2 loglarini tekshiring: `pm2 logs`
2. Nginx loglarini tekshiring: `sudo tail -f /var/log/nginx/error.log`
3. Backend loglarini tekshiring: `tail -f /var/www/skillswap/logs/backend-error.log`

