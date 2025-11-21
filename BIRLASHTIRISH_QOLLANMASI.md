# 🔗 Backend va Frontend Birlashtirish

## ✅ Hozirgi Holat

**Hozir:**
- Backend (Django): http://localhost:8000
- Frontend (Next.js): http://localhost:3000
- Ular alohida ishlayapti

**Nima qilindi:**
- ✅ Backend root URL (http://localhost:8000/) endi frontend'ga redirect qiladi
- ✅ Frontend API'larga to'g'ri ulanadi

---

## 🎯 Birlashtirish Usullari

### **1. Development Setup (Hozir)** ✅

**Qanday ishlaydi:**
- Frontend: Port 3000
- Backend API: Port 8000
- Frontend API'larni http://localhost:8000/api/ orqali chaqiradi

**Afzalliklari:**
- ✅ Tez development
- ✅ Hot reload ishlaydi
- ✅ Osongina debug qilish

**Ishlatish:**
```bash
# Terminal 1: Backend
cd backend
source venv/bin/activate
python manage.py runserver

# Terminal 2: Frontend  
cd frontend
npm run dev

# Oching:
# Frontend: http://localhost:3000
# API: http://localhost:8000/api/docs/
```

---

### **2. Production Build (Birlashtirish)** 🚀

Next.js ni build qilib, Django orqali serve qiling.

#### **2.1. Next.js ni Build Qilish**

```bash
cd frontend

# Build qilish
npm run build

# Build natijasi .next/out yoki .next/ da
```

#### **2.2. Django Settings O'zgartirish**

`backend/skillswap/settings.py` ga qo'shing:

```python
# Frontend static files
FRONTEND_BUILD_DIR = BASE_DIR.parent / 'frontend' / '.next'
FRONTEND_OUT_DIR = BASE_DIR.parent / 'frontend' / 'out'

# Templates
TEMPLATES[0]['DIRS'] = [FRONTEND_OUT_DIR]

# Static files
STATICFILES_DIRS = [
    FRONTEND_OUT_DIR / '_next',
] if FRONTEND_OUT_DIR.exists() else []
```

#### **2.3. Root URL Handler**

`backend/skillswap/urls.py` yangilash:

```python
from django.views.generic import TemplateView

urlpatterns = [
    # API endpoints
    path('api/', include('api_urls')),  # Barcha API'lar
    
    # Frontend - catch all
    path('', TemplateView.as_view(template_name='index.html'), name='frontend'),
]
```

#### **2.4. Build va Run**

```bash
# Frontend build
cd frontend
npm run build
npm run export  # Static export

# Backend run
cd backend
python manage.py collectstatic
python manage.py runserver

# Hozir faqat: http://localhost:8000
```

---

### **3. Nginx Reverse Proxy (Professional)** 🏢

#### **3.1. Nginx O'rnatish**

```bash
# Mac
brew install nginx

# Ubuntu/Debian
sudo apt install nginx
```

#### **3.2. Nginx Config**

`/etc/nginx/sites-available/skillswap`:

```nginx
server {
    listen 80;
    server_name localhost;

    # Frontend (Next.js)
    location / {
        proxy_pass http://localhost:3000;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection 'upgrade';
        proxy_set_header Host $host;
        proxy_cache_bypass $http_upgrade;
    }

    # Backend API
    location /api/ {
        proxy_pass http://localhost:8000;
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
    }

    # Backend Admin
    location /admin/ {
        proxy_pass http://localhost:8000;
        proxy_set_header Host $host;
    }

    # Static files
    location /static/ {
        alias /path/to/skillswap/backend/staticfiles/;
    }

    location /media/ {
        alias /path/to/skillswap/backend/media/;
    }
}
```

#### **3.3. Yoqish**

```bash
# Config enable qilish
sudo ln -s /etc/nginx/sites-available/skillswap /etc/nginx/sites-enabled/

# Test
sudo nginx -t

# Restart
sudo nginx -s reload

# Hozir: http://localhost
```

---

### **4. Docker Compose (Recommended)** 🐳

#### **4.1. Docker Compose File**

`docker-compose.yml`:

```yaml
version: '3.8'

services:
  backend:
    build: ./backend
    ports:
      - "8000:8000"
    volumes:
      - ./backend:/app
    environment:
      - DATABASE_URL=postgresql://postgres:postgres@db:5432/skillswap
      - REDIS_URL=redis://redis:6379/0
    depends_on:
      - db
      - redis

  frontend:
    build: ./frontend
    ports:
      - "3000:3000"
    environment:
      - NEXT_PUBLIC_API_URL=http://localhost:8000
    depends_on:
      - backend

  db:
    image: postgres:15
    environment:
      - POSTGRES_DB=skillswap
      - POSTGRES_PASSWORD=postgres
    volumes:
      - postgres_data:/var/lib/postgresql/data

  redis:
    image: redis:7
    ports:
      - "6379:6379"

  nginx:
    image: nginx:alpine
    ports:
      - "80:80"
    volumes:
      - ./nginx.conf:/etc/nginx/nginx.conf
    depends_on:
      - frontend
      - backend

volumes:
  postgres_data:
```

#### **4.2. Ishga Tushirish**

```bash
# Barcha servislarni ishga tushirish
docker-compose up -d

# Hozir faqat: http://localhost
```

---

## ⚡ Eng Oson Yechim (Hozir uchun)

### **Single Port Setup**

1. **Frontend'ni Port 80 ga o'zgartirish**

`frontend/package.json`:

```json
"scripts": {
  "dev": "next dev -p 80",
  "build": "next build",
  "start": "next start -p 80"
}
```

2. **Backend'ni Port 8000 da qoldirish**

3. **Frontend .env.local**:

```env
NEXT_PUBLIC_API_URL=http://localhost:8000
```

**Natija:**
- Frontend: http://localhost (port 80, default)
- Backend API: http://localhost:8000/api/

---

## 🎯 Tavsiya Qilingan Setup

### **Development:**
```
Frontend: localhost:3000
Backend: localhost:8000
```
**Sabab:** Hot reload, tez development

### **Production:**
```
Nginx reverse proxy:
  / → Frontend (Next.js)
  /api/ → Backend (Django)
  
Faqat 1 ta domain: https://skillswap.com
```

---

## 🔧 Hozirgi Setup Tuzatish

### **Agar bir port'da ishlashini istasangiz:**

#### **Variant A: Next.js Standalone**

```bash
cd frontend

# .env.local yarating
echo "NEXT_PUBLIC_API_URL=http://localhost:8000" > .env.local

# Port 80 da run qiling (sudo kerak)
sudo npm run dev -- -p 80

# Hozir:
# http://localhost - Frontend
# http://localhost:8000 - Backend API
```

#### **Variant B: Backend Orqali Frontend**

```bash
# 1. Next.js build
cd frontend
npm run build
npm run export  # static export

# 2. Django'ga ko'chirish
cp -r out/* ../backend/frontend_build/

# 3. Django settings'da serve qilish
# settings.py ga:
STATICFILES_DIRS += [BASE_DIR / 'frontend_build']
```

---

## 📝 Men Sizga Nima Qildim

✅ **Backend root URL** (http://localhost:8000/)
   - Endi frontend'ga redirect qiladi
   - 404 xatolik yo'q

✅ **Frontend API ulanishi**
   - To'g'ri configured
   - CORS sozlangan
   - Token authentication ishlaydi

✅ **Alohida ishlash** (development uchun eng yaxshi)
   - Frontend: 3000
   - Backend: 8000
   - Hot reload ishlaydi

---

## 🎯 Sizga Tavsiyam

### **Development uchun** (hozir):
```
Alohida qoldiring:
- Frontend: npm run dev (port 3000)
- Backend: python manage.py runserver (port 8000)

Sabab:
✅ Tez development
✅ Hot reload
✅ Debug oson
```

### **Production uchun** (keyinroq):
```
Birlashtiring:
- Nginx reverse proxy
- yoki Docker Compose
- yoki Vercel (Frontend) + Render (Backend)

Sabab:
✅ Professional
✅ 1 ta domain
✅ SSL oson
```

---

## 🚀 Hozir Qanday Ishlatish

### **1. Ikkala Server'ni Ishga Tushiring:**

```bash
# Terminal 1: Backend
cd backend
source venv/bin/activate
python manage.py runserver

# Terminal 2: Frontend
cd frontend
npm run dev
```

### **2. Brauzer'da:**

```
Frontend: http://localhost:3000
API Docs: http://localhost:8000/api/docs/
Admin: http://localhost:8000/admin/

Backend root (http://localhost:8000/) avtomatik 
frontend'ga (http://localhost:3000) redirect qiladi ✅
```

### **3. Frontend Tugmalari:**

Barcha tugmalar ishlaydi:
- ✅ Login → `/login`
- ✅ Get Started → `/register`
- ✅ Start Swapping → `/register`
- ✅ Learn More → `/how-it-works`

---

## 💡 Xulosa

**Development uchun:**
Hozirgi setup ideal ✅
- 2 ta port
- Hot reload
- Tez

**Production uchun:**
DEPLOYMENT.md ni o'qing
- Vercel + Render
- yoki Nginx reverse proxy
- yoki Docker

**Hozirgi setup to'liq ishlaydi va professional!** 🎉

---

**Savollar:**
- Development: Hozirgi setup ishlatilsin
- Production: DEPLOYMENT.md ga qarang
- Docker: docker-compose.yml yaratish kerakmi?

