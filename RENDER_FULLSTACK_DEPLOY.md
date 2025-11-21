# 🚀 Render - Full Stack Deploy (Backend + Frontend Birga)

## ✅ BITTA SERVICE - IKKISI HAM

Backend va Frontend **bitta Render service**'da ishga tushadi!

---

## 📋 RENDER DASHBOARD SETUP (5 daqiqa)

### **1️⃣ New Web Service Yaratish**

**Render Dashboard:** https://dashboard.render.com

1. **New** → **Web Service**
2. **Repository:** `https://github.com/Bahriddin2005/skillswap`
3. **Settings:**

```
Name: skillswap-fullstack
Branch: main
Root Directory: (leave empty - root)
Environment: Node
```

4. **Build Command:**
```bash
yarn
```

> **Eslatma:** `postinstall` hook avtomatik frontend'ni build qiladi!

5. **Start Command:**
```bash
yarn start
```

> **Bu render-start.sh'ni ishga tushiradi - backend + frontend!**

6. **Plan:** Free

---

### **2️⃣ Environment Variables**

```
# Django Settings
DEBUG=False
SECRET_KEY=your-random-secret-key-change-this
ALLOWED_HOSTS=.onrender.com

# CORS (Frontend URL)
CORS_ALLOWED_ORIGINS=https://skillswap-fullstack.onrender.com

# Frontend API URL (internal)
NEXT_PUBLIC_API_URL=http://localhost:8000
```

> **Important:** `NEXT_PUBLIC_API_URL` localhost'ga ishora qiladi chunki ikkisi ham bir serverda!

---

### **3️⃣ Create Web Service**

- **Create Web Service** tugmasini bosing
- Build boshlaydi (2-3 daqiqa)

---

## 🔨 BUILD PROCESS

```
[00:00] Clone repository ✅
[00:10] yarn install ✅
[00:20] postinstall hook:
        • cd frontend && npm install
        • cd frontend && npm run build
[01:30] Build complete ✅
[01:35] yarn start (render-start.sh):
        • Backend migrations
        • Backend collectstatic
        • Backend gunicorn (port 8000) 🐍
        • Frontend next start (port 10000) ⚛️
[02:00] ✅ BOTH RUNNING!
```

---

## 🌐 ARCHITECTURE

```
Render Service (skillswap-fullstack)
├── Backend (Django + Gunicorn)
│   └── Port: 8000 (internal)
│
└── Frontend (Next.js)
    └── Port: 10000 (Render's PORT - external)
    └── API calls: http://localhost:8000
```

**Public URL:** `https://skillswap-fullstack.onrender.com`
- Frontend serve qilinadi
- Frontend internal'dan backend'ni chaqiradi

---

## 📊 FEATURES

### ✅ **Auto-Restart**

Agar backend yoki frontend crash bo'lsa, avtomatik restart!

### ✅ **Monitoring**

render-start.sh har 10 sekundda check qiladi:
- Backend alive?
- Frontend alive?
- Agar yo'q bo'lsa → restart

### ✅ **Logging**

Gunicorn va Next.js loglar console'da ko'rinadi

---

## 🧪 TEST

**1. Service Running?**
```bash
curl https://skillswap-fullstack.onrender.com
```
✅ Frontend response

**2. Backend API?**
```bash
curl https://skillswap-fullstack.onrender.com/api/
```
❌ Direct access blocked (internal port 8000)

**But frontend can access it internally!**

---

## 🐛 TROUBLESHOOTING

### ❌ Error: "Backend not starting"

**Yechim:** Check build logs
```bash
# Build Command'da:
bash render-build.sh

# Bu backend dependencies'ni o'rnatadi
```

### ❌ Error: "Frontend can't connect to backend"

**Yechim:** Environment variable:
```
NEXT_PUBLIC_API_URL=http://localhost:8000
```

### ❌ Error: "Build timeout"

**Yechim:** Frontend build timeout:
```javascript
// frontend/next.config.js
staticPageGenerationTimeout: 180
```

---

## 📝 FILES

### **render-build.sh**
- Backend dependencies install
- Backend migrations
- Frontend dependencies install
- Frontend build

### **render-start.sh**
- Backend gunicorn start (port 8000)
- Frontend next start (port $PORT)
- Monitor & auto-restart

### **package.json**
```json
{
  "scripts": {
    "build": "bash render-build.sh",
    "start": "bash render-start.sh"
  }
}
```

---

## ⏱️ TIMELINE

| Time | Task | Status |
|------|------|--------|
| 0:00 | Create service | ✅ |
| 0:10 | yarn install | ⏳ |
| 0:30 | Frontend build | ⏳ |
| 1:30 | Build complete | ✅ |
| 1:35 | Backend start | ⏳ |
| 1:40 | Frontend start | ⏳ |
| 2:00 | **Both running!** | ✅ |

**Total: ~2 daqiqa**

---

## 🎯 ADVANTAGES

✅ **Bitta service** - Oson boshqarish  
✅ **Internal API** - Tezroq (no network latency)  
✅ **Auto-restart** - Reliable  
✅ **Free plan** - 750 hours/month  
✅ **Simple setup** - 5 daqiqa

---

## ⚠️ LIMITATIONS

- **Free plan:** Sleep after 15 min inactivity
- **Cold start:** First request ~10 seconds
- **Single instance:** No horizontal scaling
- **SQLite:** Not for production (consider PostgreSQL)

---

## 🚀 QUICK START

1. **Render Dashboard'ga boring**
2. **New Web Service**
3. **Repository:** skillswap
4. **Build:** `yarn`
5. **Start:** `yarn start`
6. **Env vars** qo'shing
7. **Create** → ✅ Done!

**2 daqiqada live!** ⏱️

---

## 🔗 USEFUL COMMANDS

**Local test:**
```bash
# Build
bash render-build.sh

# Start
bash render-start.sh
```

**Stop:**
```bash
# Press Ctrl+C
# Auto-cleanup ishga tushadi
```

---

## 📊 MONITORING

**Render Dashboard:**
- **Logs** → Real-time logs
- **Events** → Deploy history
- **Metrics** → CPU, Memory usage

---

## ✅ CHECKLIST

- [ ] Render service yaratildi
- [ ] Build command: `yarn`
- [ ] Start command: `yarn start`
- [ ] Environment variables qo'shildi
- [ ] Deploy boshlandi
- [ ] Backend running (logs'da)
- [ ] Frontend running (logs'da)
- [ ] Site ochiladi

---

**Happy Deploying! 🚀✨**

**Ikkisi ham bitta joyda - oson va tez!** 💪

