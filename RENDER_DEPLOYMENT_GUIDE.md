# 🚀 Render.com - Backend + Frontend Deploy

## ✅ QUICK SOLUTION - Backend va Frontend Birga

### **VARIANT 1: Render Dashboard (Manual) - ENG OSON** ⭐

#### 1️⃣ Backend Service Yaratish

**Render Dashboard:**
1. `New` → `Web Service`
2. GitHub repo: `https://github.com/Bahriddin2005/skillswap`
3. **Settings:**
   ```
   Name: skillswap-backend
   Branch: main
   Root Directory: backend
   Environment: Python 3
   Build Command: pip install -r requirements-render.txt && python manage.py collectstatic --noinput && python manage.py migrate --noinput
   Start Command: gunicorn skillswap.wsgi:application --bind 0.0.0.0:$PORT --workers 2
   Plan: Free
   ```

4. **Environment Variables:**
   ```
   DEBUG=False
   SECRET_KEY=django-insecure-YOUR-SECRET-KEY-HERE
   ALLOWED_HOSTS=.onrender.com
   CORS_ALLOWED_ORIGINS=https://skillswap-frontend.onrender.com
   DATABASE_URL=sqlite:///db.sqlite3
   ```

5. **Create Web Service** → ✅

#### 2️⃣ Frontend Service Yangilash

**Hozirgi skillswap service:**
1. Dashboard → skillswap service → **Environment**
2. **Environment Variables:**
   ```
   NEXT_PUBLIC_API_URL=https://skillswap-backend.onrender.com
   ```

3. **Manual Deploy** → ✅

---

### **VARIANT 2: render.yaml (Auto) - PROFESSIONAL** 🎯

`render.yaml` fayli tayyor! Render Dashboard'da:

1. **Settings** → **Blueprint**
2. **Connect** render.yaml
3. **Auto-deploy** yoqilgan
4. **Push** qilsangiz ikkisi ham deploy bo'ladi

---

## 📝 QADAMLAR (Manual Variant):

### **1. Backend Deploy:**

```bash
# Render Dashboard
New → Web Service
Repository: skillswap
Root: backend
Environment: Python 3

Build: pip install -r requirements-render.txt && python manage.py collectstatic --noinput && python manage.py migrate --noinput

Start: gunicorn skillswap.wsgi:application --bind 0.0.0.0:$PORT --workers 2

Env Vars:
  DEBUG=False
  ALLOWED_HOSTS=.onrender.com
  CORS_ALLOWED_ORIGINS=https://skillswap-frontend.onrender.com
```

**Deploy** → Kutib turing (2-3 min)

**Natija:** `https://skillswap-backend.onrender.com` ✅

---

### **2. Frontend Environment Update:**

```bash
# Hozirgi frontend service
Settings → Environment → Add

NEXT_PUBLIC_API_URL=https://skillswap-backend.onrender.com
```

**Manual Deploy** → ✅

---

### **3. Test:**

**Backend:**
```bash
curl https://skillswap-backend.onrender.com/api/health/
```

**Frontend:**
```
https://skillswap-frontend.onrender.com
```

**Result:** ✅ Ikkalasi ham ishlaydi!

---

## 🔧 BACKEND SETTINGS

`backend/skillswap/settings.py`:

```python
import os

DEBUG = os.getenv('DEBUG', 'False') == 'True'
ALLOWED_HOSTS = os.getenv('ALLOWED_HOSTS', '').split(',')

CORS_ALLOWED_ORIGINS = os.getenv(
    'CORS_ALLOWED_ORIGINS', 
    'http://localhost:3000'
).split(',')

# Database
DATABASES = {
    'default': {
        'ENGINE': 'django.db.backends.sqlite3',
        'NAME': BASE_DIR / 'db.sqlite3',
    }
}

# Static files
STATIC_URL = '/static/'
STATIC_ROOT = BASE_DIR / 'staticfiles'
STATICFILES_STORAGE = 'whitenoise.storage.CompressedManifestStaticFilesStorage'
```

---

## 🌐 URLS

**Backend:** `https://skillswap-backend.onrender.com`
- API: `/api/`
- Admin: `/admin/`
- Health: `/api/health/`

**Frontend:** `https://skillswap-frontend.onrender.com`
- Landing: `/`
- Dashboard: `/dashboard`
- Login: `/login`

---

## 🐛 TROUBLESHOOTING

### ❌ Backend Error: "Module not found"

**Yechim:** `requirements-render.txt` tekshiring

### ❌ Frontend Error: "Failed to fetch"

**Yechim:** 
```bash
# Frontend environment
NEXT_PUBLIC_API_URL=https://skillswap-backend.onrender.com
```

### ❌ CORS Error

**Yechim:**
```python
# Backend settings.py
CORS_ALLOWED_ORIGINS = [
    'https://skillswap-frontend.onrender.com',
]
```

---

## ✅ FINAL CHECKLIST

- [ ] Backend service yaratildi
- [ ] Backend deploy muvaffaqiyatli
- [ ] Backend URL olindi
- [ ] Frontend environment yangilandi
- [ ] Frontend redeploy qilindi
- [ ] Ikkala service ishlayapti
- [ ] CORS to'g'ri sozlandi

---

## 🎯 NEXT STEPS

1. **Backend deploy** qiling (3 min)
2. **Backend URL** oling
3. **Frontend env** yangilang
4. **Frontend redeploy** qiling
5. **Test** qiling - ✅ Ishlaydi!

---

**Good luck! 🚀✨**

