# 🚀 Render.com'ga Deploy Qilish

## ✅ QUICK SOLUTION - 2 TA VARIANT

### **VARIANT 1: Alohida Deploy (Tavsiya etiladi)** ⭐

Backend va Frontend'ni alohida service sifatida deploy qiling.

#### 1️⃣ Backend Deploy

**Render Dashboard:**
1. `New` → `Web Service`
2. GitHub repo'ni ulang: `https://github.com/Bahriddin2005/skillswap`
3. **Settings:**
   - **Name:** `skillswap-backend`
   - **Root Directory:** `backend`
   - **Environment:** `Python 3`
   - **Build Command:**
     ```bash
     pip install -r requirements.txt && python manage.py collectstatic --noinput && python manage.py migrate --noinput
     ```
   - **Start Command:**
     ```bash
     gunicorn skillswap.wsgi:application --bind 0.0.0.0:$PORT --workers 2
     ```
   - **Plan:** Free

4. **Environment Variables:**
   ```
   DEBUG=False
   SECRET_KEY=your-secret-key-here
   ALLOWED_HOSTS=.onrender.com
   CORS_ALLOWED_ORIGINS=https://skillswap-frontend.onrender.com
   ```

5. **Deploy!** ✅

#### 2️⃣ Frontend Deploy

**Render Dashboard:**
1. `New` → `Web Service`
2. GitHub repo'ni ulang (same repo)
3. **Settings:**
   - **Name:** `skillswap-frontend`
   - **Root Directory:** `frontend`
   - **Environment:** `Node`
   - **Build Command:**
     ```bash
     npm install && npm run build
     ```
   - **Start Command:**
     ```bash
     npm start
     ```
   - **Plan:** Free

4. **Environment Variables:**
   ```
   NODE_ENV=production
   NEXT_PUBLIC_API_URL=https://skillswap-backend.onrender.com
   ```

5. **Deploy!** ✅

---

### **VARIANT 2: Bitta Service (Simple)** 

Frontend'ni static deploy qiling (faqat frontend).

#### 1️⃣ Static Site Deploy

**Render Dashboard:**
1. `New` → `Static Site`
2. GitHub repo'ni ulang
3. **Settings:**
   - **Name:** `skillswap`
   - **Root Directory:** `frontend`
   - **Build Command:**
     ```bash
     npm install && npm run build
     ```
   - **Publish Directory:** `frontend/out`
   
4. **Next.js Config:**

   `frontend/next.config.js` ga qo'shing:
   ```javascript
   /** @type {import('next').NextConfig} */
   const nextConfig = {
     output: 'export',
     images: { unoptimized: true },
     trailingSlash: true,
     eslint: { ignoreDuringBuilds: true },
   }
   
   module.exports = nextConfig
   ```

5. **Deploy!** ✅

---

## 🔧 KERAKLI FAYLLAR

### 1. `backend/requirements.txt`

```txt
Django==4.2.7
djangorestframework==3.14.0
django-cors-headers==4.3.1
gunicorn==21.2.0
psycopg2-binary==2.9.9
python-dotenv==1.0.0
Pillow==10.1.0
```

### 2. `backend/skillswap/settings.py`

```python
import os
from pathlib import Path

# SECURITY WARNING: keep the secret key used in production secret!
SECRET_KEY = os.environ.get('SECRET_KEY', 'your-default-secret-key')

# SECURITY WARNING: don't run with debug turned on in production!
DEBUG = os.environ.get('DEBUG', 'False') == 'True'

ALLOWED_HOSTS = os.environ.get('ALLOWED_HOSTS', '').split(',')
if not ALLOWED_HOSTS:
    ALLOWED_HOSTS = ['*']

# CORS
CORS_ALLOWED_ORIGINS = os.environ.get('CORS_ALLOWED_ORIGINS', '').split(',')
if not CORS_ALLOWED_ORIGINS:
    CORS_ALLOW_ALL_ORIGINS = True

# Static files
STATIC_URL = '/static/'
STATIC_ROOT = os.path.join(BASE_DIR, 'staticfiles')

# Media files
MEDIA_URL = '/media/'
MEDIA_ROOT = os.path.join(BASE_DIR, 'media')
```

---

## 🐛 TROUBLESHOOTING

### ❌ Error: "Backend virtual environment topilmadi"

**Sabab:** `start.py` local development uchun.

**Yechim:** Render'da `build` va `start` commands'ni to'g'ri qo'ying (yuqoridagi ko'rsatmalarda).

---

### ❌ Error: "Module 'gunicorn' not found"

**Yechim:** `backend/requirements.txt` ga qo'shing:
```
gunicorn==21.2.0
```

---

### ❌ Error: "npm start fails"

**Yechim:** `frontend/package.json` da:
```json
{
  "scripts": {
    "start": "next start"
  }
}
```

---

### ❌ Error: "Static files not found"

**Yechim:** Build command'ga qo'shing:
```bash
python manage.py collectstatic --noinput
```

---

## ✅ FINAL CHECKLIST

- [ ] Backend deploy qilindi
- [ ] Frontend deploy qilindi
- [ ] Environment variables to'g'ri
- [ ] CORS sozlandi
- [ ] Database migrate bo'ldi
- [ ] Static files collect qilindi
- [ ] Frontend API URL to'g'ri

---

## 🌐 TEST

Backend: `https://skillswap-backend.onrender.com/api/`
Frontend: `https://skillswap-frontend.onrender.com/`

**API Test:**
```bash
curl https://skillswap-backend.onrender.com/api/health/
```

---

## 📚 QO'SHIMCHA

- [Render Docs](https://render.com/docs)
- [Django Deployment](https://docs.djangoproject.com/en/4.2/howto/deployment/)
- [Next.js Deployment](https://nextjs.org/docs/deployment)

---

## 💡 TIPS

1. **Free Plan:** 15 daqiqa inactivity'dan keyin sleep mode'ga o'tadi
2. **Custom Domain:** Render'da sozlash mumkin
3. **Environment Variables:** Render Dashboard'da o'zgartirish mumkin
4. **Logs:** Real-time logs Render Dashboard'da

---

## 🎯 SUMMARY

**Eng oson variant:**
1. Backend'ni alohida deploy qiling (Python + Gunicorn)
2. Frontend'ni alohida deploy qiling (Node + Next.js)
3. Environment variables'ni sozlang
4. Done! ✅

**URL'lar:**
- Backend: `https://your-backend.onrender.com`
- Frontend: `https://your-frontend.onrender.com`

---

**Happy Deploying! 🚀✨**

