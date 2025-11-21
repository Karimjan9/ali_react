# 🚀 Render Deployment Guide - Swapskil

## 📋 Umumiy Ma'lumot

Bu qo'llanma Swapskil loyihasini Render'ga deploy qilish uchun batafsil ko'rsatmalarni o'z ichiga oladi.

## 🔧 Render'da Service'lar

### 1. Backend Service (Django)
- **Type:** Web Service
- **Runtime:** Python 3.11
- **Build Command:** `pip install -r backend/requirements-simple.txt && cd backend && python manage.py collectstatic --noinput`
- **Start Command:** `cd backend && gunicorn skillswap.wsgi:application --bind 0.0.0.0:$PORT --workers 2 --timeout 120`

### 2. Frontend Service (Next.js)
- **Type:** Web Service
- **Runtime:** Node.js 20.18.0
- **Build Command:** `cd frontend && npm install && npm run build`
- **Start Command:** `cd frontend && npm start`

### 3. Database (PostgreSQL)
- **Type:** PostgreSQL Database
- **Plan:** Starter

## 📝 Deployment Qadamlari

### 1. Render Dashboard'ga Kirish

1. [Render Dashboard](https://dashboard.render.com) ga kiring
2. "New +" tugmasini bosing
3. "Blueprint" ni tanlang

### 2. Repository'ni Ulash

1. GitHub repository'ni ulang
2. `render.yaml` faylini tanlang
3. "Apply" tugmasini bosing

### 3. Environment Variables Sozlash

#### Backend Service uchun:

```
SECRET_KEY=<your-secret-key>
DEBUG=False
ALLOWED_HOSTS=swapskil-backend.onrender.com,swapskil.com,www.swapskil.com
CORS_ALLOWED_ORIGINS=https://swapskil-frontend.onrender.com,https://swapskil.com,https://www.swapskil.com
STATIC_ROOT=/opt/render/project/src/backend/staticfiles
MEDIA_ROOT=/opt/render/project/src/backend/media
```

#### Frontend Service uchun:

```
NEXT_PUBLIC_API_URL=https://swapskil-backend.onrender.com/api
NODE_ENV=production
PORT=3000
```

## 🔍 Muammolarni Hal Qilish

### Backend'ga ulanib bo'lmayapti

1. **CORS sozlamalarini tekshiring:**
   - Backend'da `CORS_ALLOWED_ORIGINS` Frontend URL'ni o'z ichiga olishi kerak
   - Frontend'da `NEXT_PUBLIC_API_URL` to'g'ri backend URL'ga ishora qilishi kerak

2. **Environment Variables tekshiring:**
   - Barcha kerakli o'zgaruvchilar sozlanganini tekshiring
   - `NEXT_PUBLIC_API_URL` Frontend service'da to'g'ri sozlanganini tekshiring

3. **Build loglarini ko'ring:**
   - Render Dashboard'da har bir service uchun "Logs" bo'limini ko'ring
   - Xatoliklarni aniqlang va tuzating

### Database Connection Xatosi

1. **Database URL tekshiring:**
   - Render Dashboard'da Database service'ni oching
   - "Connection String" ni ko'ring
   - Backend service'da `DATABASE_URL` to'g'ri sozlanganini tekshiring

2. **Migrations bajarilganini tekshiring:**
   - Backend build command'ga migrations qo'shing:
     ```bash
     pip install -r backend/requirements-simple.txt && cd backend && python manage.py migrate && python manage.py collectstatic --noinput
     ```

### Static Files Ko'rinmayapti

1. **Collectstatic bajarilganini tekshiring:**
   - Build command'da `python manage.py collectstatic --noinput` borligini tekshiring
   - `STATIC_ROOT` to'g'ri sozlanganini tekshiring

2. **WhiteNoise sozlamalarini tekshiring:**
   - `requirements-simple.txt` da `whitenoise` borligini tekshiring
   - `settings.py` da WhiteNoise middleware qo'shilganini tekshiring

## 🔄 Manual Deployment

Agar `render.yaml` ishlamasa, quyidagi qadamlarni bajaring:

### Backend Service Yaratish:

1. "New +" → "Web Service"
2. Repository'ni tanlang
3. Quyidagi sozlamalarni kiriting:
   - **Name:** swapskil-backend
   - **Environment:** Python 3
   - **Build Command:** `pip install -r backend/requirements-simple.txt && cd backend && python manage.py collectstatic --noinput`
   - **Start Command:** `cd backend && gunicorn skillswap.wsgi:application --bind 0.0.0.0:$PORT --workers 2 --timeout 120`

### Frontend Service Yaratish:

1. "New +" → "Web Service"
2. Repository'ni tanlang
3. Quyidagi sozlamalarni kiriting:
   - **Name:** swapskil-frontend
   - **Environment:** Node
   - **Build Command:** `cd frontend && npm install && npm run build`
   - **Start Command:** `cd frontend && npm start`

### Database Yaratish:

1. "New +" → "PostgreSQL"
2. Quyidagi sozlamalarni kiriting:
   - **Name:** swapskil-db
   - **Database:** swapskil
   - **User:** swapskil_user

## 📊 Service URL'lar

Deployment'dan keyin quyidagi URL'lar yaratiladi:

- **Backend:** `https://swapskil-backend.onrender.com`
- **Frontend:** `https://swapskil-frontend.onrender.com`
- **API:** `https://swapskil-backend.onrender.com/api/`
- **Admin:** `https://swapskil-backend.onrender.com/admin/`

## 🔐 Custom Domain Ulash

1. Render Dashboard'da service'ni oching
2. "Settings" → "Custom Domains"
3. Domain'ni qo'shing
4. DNS sozlamalarini qo'shing:
   - **CNAME:** `swapskil.com` → `swapskil-frontend.onrender.com`
   - **CNAME:** `api.swapskil.com` → `swapskil-backend.onrender.com`

## 📞 Yordam

Muammo bo'lsa:
1. Render Dashboard'da "Logs" bo'limini ko'ring
2. Build va Runtime loglarini tekshiring
3. Environment Variables'ni tekshiring
4. Render Support'ga murojaat qiling

