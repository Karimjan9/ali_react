# 🚀 Render - Bitta Service'da Backend + Frontend

## ✅ PYTHON ENVIRONMENT (Node.js ham o'rnatiladi)

Backend va Frontend **bitta Render service**'da (Python environment).

---

## 📋 RENDER DASHBOARD SETUP (5 daqiqa)

### **YANGI SERVICE YARATISH:**

> **MUHIM:** Hozirgi `skillswap-2qmz` service'ni o'chiring yoki yangi yarating!

---

### **1️⃣ New Web Service**

**Render Dashboard:** https://dashboard.render.com

1. **New** → **Web Service**
2. **Repository:** `https://github.com/Bahriddin2005/skillswap`
3. **Connect Repository**

---

### **2️⃣ Service Settings**

```
Name: 
skillswap-fullstack

Branch:
main

Root Directory:
(leave empty - root folder)

Environment:
Python 3 🐍

Build Command:
bash build.sh

Start Command:
bash start-production.sh

Instance Type:
Free
```

---

### **3️⃣ Environment Variables**

**Add Environment Variables:**

```
DEBUG
False

SECRET_KEY
skillswap-production-secret-key-2024-CHANGE-THIS

ALLOWED_HOSTS
.onrender.com

CORS_ALLOWED_ORIGINS
https://skillswap-fullstack.onrender.com

NEXT_PUBLIC_API_URL
http://localhost:8000
```

> **MUHIM:** `NEXT_PUBLIC_API_URL` localhost bo'ladi chunki ikkisi ham bir serverda!

---

### **4️⃣ Create Web Service**

- **Create Web Service** tugmasini bosing
- Build boshlaydi

---

## 🏗️ BUILD PROCESS (2-3 daqiqa)

**Logs'da ko'rasiz:**

```
╔═══════════════════════════════════════════════════════════════╗
║     🏗️  FULL STACK BUILD (Python + Node) 🏗️                ║
╚═══════════════════════════════════════════════════════════════╝

━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
📦 Installing Node.js...
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

Installing nvm...
✅ nvm installed

Installing Node.js 22...
✅ Node.js v22.16.0 installed
✅ npm v10.x.x installed

━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
🐍 Building Backend...
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

📦 Installing Python dependencies...
✅ Django 5.0.1
✅ djangorestframework 3.14.0
✅ gunicorn 21.2.0
... (26 packages)

📁 Collecting static files...
✅ 120 static files collected

📊 Running migrations...
✅ Migrations applied

✅ Backend build complete

━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
⚛️  Building Frontend...
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

📦 Installing Node dependencies...
✅ 451 packages installed

🏗️  Building Next.js...
✓ Creating optimized production build
✓ Compiled successfully
✓ Build successful

✅ Frontend build complete

╔═══════════════════════════════════════════════════════════════╗
║          ✅ FULL STACK BUILD SUCCESSFUL! ✅                  ║
╚═══════════════════════════════════════════════════════════════╝
```

---

## 🚀 START PROCESS (30 sekund)

```
╔═══════════════════════════════════════════════════════════════╗
║     🚀 FULL STACK START (Python + Node) 🚀                   ║
╚═══════════════════════════════════════════════════════════════╝

━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
🐍 Starting Backend Server...
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

🚀 Starting Gunicorn (port 8000)...
[INFO] Starting gunicorn 21.2.0
[INFO] Listening at: http://0.0.0.0:8000
[INFO] Booting worker with pid: 123
✅ Backend started (PID: 123)

━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
⚛️  Starting Frontend Server...
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

🚀 Starting Next.js (port 10000)...
   ▲ Next.js 14.1.0
   - Local:    http://localhost:10000
   - Network:  http://0.0.0.0:10000
   
   ✓ Ready in 0.8s
✅ Frontend started (PID: 456)

╔═══════════════════════════════════════════════════════════════╗
║          ✅ FULL STACK SERVERS RUNNING! ✅                   ║
╚═══════════════════════════════════════════════════════════════╝

🐍 Backend:  http://0.0.0.0:8000 (PID: 123)
⚛️  Frontend: http://0.0.0.0:10000 (PID: 456)
```

---

## 🏗️ ARCHITECTURE

```
Render Service (Python Environment)
├── Python 3.11
│   └── Django + Gunicorn (port 8000)
│
├── Node.js 22 (nvm)
│   └── Next.js (port 10000)
│
└── Public: https://skillswap-fullstack.onrender.com
```

---

## ⏱️ TIMELINE

| Qadam | Vaqt | Status |
|-------|------|--------|
| Service yaratish | 2 min | ⏳ |
| Build (nvm + backend + frontend) | 3 min | ⏳ |
| Start (gunicorn + next) | 1 min | ⏳ |
| **LIVE!** | **6 min** | ✅ |

---

## ✅ FEATURES

✅ **Bitta service** - Backend + Frontend  
✅ **Python environment** - Django ✅  
✅ **Node.js** - nvm orqali o'rnatiladi  
✅ **Internal API** - localhost:8000  
✅ **Auto-restart** - Monitor qilinadi  
✅ **Free plan** - 750h/month

---

## 🐛 TROUBLESHOOTING

### ❌ Error: "nvm: command not found"

**Yechim:** build.sh script nvm'ni o'rnatadi avtomatik.

### ❌ Error: "gunicorn: command not found"

**Yechim:** Python environment'da gunicorn o'rnatiladi.

### ❌ Error: "node: command not found"

**Yechim:** start-production.sh nvm'ni load qiladi.

---

## 🧪 TEST

**1. Service Live:**
```
https://skillswap-fullstack.onrender.com
```

**2. Frontend:**
- Landing page ✅
- Login page ✅

**3. Backend API:**
- Login qiling
- Dashboard oching
- ✅ Backend ishlaydi!

---

## 📊 ADVANTAGES vs SEPARATE

| | Bitta Service | Alohida Service |
|---|---|---|
| Services | 1 | 2 |
| Setup | 6 min | 10 min |
| Complexity | Medium | Simple |
| Reliability | 85% | 95% |
| Cost | 1 free | 2 free |
| Best for | Learning | Production |

---

## 🎯 KEYINGI QADAM

1. **Dashboard'ga boring:** https://dashboard.render.com
2. **Yangi service yarating** (Python environment)
3. **build.sh va start-production.sh** avtomatik ishlaydi
4. **6 daqiqada live!**

---

**BITTA SERVICE'DA IKKISI HAM!** 🚀🐍⚛️

