# 🚀 Backend Deploy - Production Ready (Gunicorn)

## ✅ TAYYOR! ENDI DEPLOY QILING!

---

## 📋 ANIQ QADAMLAR (5 daqiqa)

### **1️⃣ Render Dashboard'ga boring**

👉 https://dashboard.render.com

---

### **2️⃣ New Web Service yarating**

- **New** tugmasini bosing (yuqori o'ng burchak)
- **Web Service** ni tanlang

---

### **3️⃣ Repository ulang**

- **Connect** tugmasini bosing
- GitHub'dan **skillswap** ni tanlang
- Agar yo'q bo'lsa, GitHub account ulang

---

### **4️⃣ Service Settings (Copy-Paste qiling)**

**Service Name:**
```
skillswap-backend
```

**Branch:**
```
main
```

**Root Directory:**
```
backend
```

**Environment:**
```
Python 3
```

**Build Command (Copy qiling):**
```
pip install -r requirements-render.txt && python manage.py collectstatic --noinput && python manage.py migrate --noinput
```

**Start Command (Copy qiling):**
```
gunicorn skillswap.wsgi:application --bind 0.0.0.0:$PORT --workers 2 --timeout 120 --access-logfile - --error-logfile -
```

**Instance Type:**
```
Free
```

---

### **5️⃣ Environment Variables (4 ta qo'shing)**

**Add Environment Variable** tugmasini bosing va birma-bir qo'shing:

**Variable 1:**
```
Key: DEBUG
Value: False
```

**Variable 2:**
```
Key: SECRET_KEY
Value: skillswap-production-secret-key-2024-CHANGE-THIS-TO-RANDOM
```

**Variable 3:**
```
Key: ALLOWED_HOSTS
Value: .onrender.com
```

**Variable 4:**
```
Key: CORS_ALLOWED_ORIGINS
Value: https://skillswap-2qmz.onrender.com
```

---

### **6️⃣ Create Web Service**

- Pastdagi **Create Web Service** tugmasini bosing
- Build boshlaydi (2-3 daqiqa)

---

## ⏱️ DEPLOY TIMELINE

```
[00:00] Service yaratish                     30s
[00:30] Build boshlandi                      
        • Clone repository                   10s
        • pip install                        30s
        • collectstatic                      5s
        • migrate                            5s
[02:00] Build complete ✅
[02:05] Start command
        • gunicorn start                     10s
        • Workers ready                      5s
[02:20] ✅ BACKEND LIVE!
```

**Total: ~2.5 daqiqa** ⏱️

---

## 🧪 BUILD LOGS (Kutilayotgan)

```
==> Building...
==> Running build command: pip install -r requirements-render.txt...

Collecting Django==5.0.1
✅ Successfully installed Django-5.0.1
✅ Successfully installed djangorestframework-3.14.0
✅ Successfully installed django-cors-headers-4.3.1
✅ Successfully installed gunicorn-21.2.0
✅ Successfully installed psycopg2-binary-2.9.9
... (26 packages total)

==> Collecting static files...
120 static files copied to 'staticfiles'.
✅ Static files collected

==> Running migrations...
Operations to perform:
  Apply all migrations
Running migrations:
  Applying contenttypes.0001_initial... OK
  Applying auth.0001_initial... OK
  Applying users.0001_initial... OK
  Applying skills.0001_initial... OK
✅ Migrations complete

==> Build successful 🎉

==> Deploying...
==> Running start command: gunicorn...

[INFO] Starting gunicorn 21.2.0
[INFO] Listening at: http://0.0.0.0:10000
[INFO] Using worker: sync
[INFO] Booting worker with pid: 123
[INFO] Booting worker with pid: 124

==> Your service is live 🎉
==> https://skillswap-backend-xxxx.onrender.com
```

---

## 📝 BACKEND URL OLING

Deploy muvaffaqiyatli bo'lgandan keyin:

**Backend URL:** `https://skillswap-backend-xxxx.onrender.com`

Bu URL'ni **copy qiling** - frontend uchun kerak!

---

## 🔗 FRONTEND UPDATE (2 daqiqa)

Backend deploy bo'lgach:

**1. Frontend service'ga boring:**
- Dashboard → skillswap-2qmz service

**2. Environment variables:**
- Settings → Environment
- **Add Environment Variable**

```
Key: NEXT_PUBLIC_API_URL
Value: https://skillswap-backend-xxxx.onrender.com
```

> **MUHIM:** Backend URL'ni o'rniga haqiqiy URL kiriting!

**3. Manual Deploy:**
- **Manual Deploy** tugmasini bosing
- 2 daqiqa kutib turing

---

## 🧪 TEST

**1. Backend test:**
```bash
curl https://skillswap-backend-xxxx.onrender.com/api/
```

**2. Frontend:**
```
https://skillswap-2qmz.onrender.com
```

**3. Integration:**
- Frontend'ni oching
- Login qiling
- Dashboard → ✅ Backend API ishlaydi!

---

## ✅ FINAL CHECKLIST

- [ ] Backend service yaratildi
- [ ] Environment variables qo'shildi
- [ ] Build successful
- [ ] Backend URL copy qilindi
- [ ] Frontend env yangilandi
- [ ] Frontend redeploy qilindi
- [ ] Test qilindi - ✅ Ishlaydi!

---

## 🌐 FINAL URLS

```
Frontend: https://skillswap-2qmz.onrender.com
Backend:  https://skillswap-backend-xxxx.onrender.com
```

---

## 🎯 HOZIR QILING

1. **Dashboard:** https://dashboard.render.com
2. **New → Web Service**
3. **Yuqoridagi settings'ni copy-paste qiling**
4. **Create!**
5. **2.5 daqiqada backend live!** ✅

---

**PRODUCTION READY WITH GUNICORN!** 🚀⭐

