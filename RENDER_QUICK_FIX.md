# 🚨 RENDER DEPLOY - TEZKOR YECHIM

## ❌ MUAMMO

```
❌ Backend virtual environment topilmadi!
❌ Frontend dependencies topilmadi!
error Command failed with exit code 1.
```

**Sabab:** `yarn start` local development script'ni ishga tushiryapti.

---

## ✅ YECHIM - 3 TA VARIANT

### **VARIANT 1: Frontend Only (Eng oson)** ⭐⭐⭐

Faqat frontend'ni deploy qiling (Backend'siz).

#### Render Dashboard'da:

1. **New** → **Static Site**
2. Repository: `https://github.com/Bahriddin2005/skillswap`
3. **Settings:**
   ```
   Name: skillswap
   Branch: main
   Root Directory: frontend
   Build Command: npm install && npm run build && npm run export
   Publish Directory: frontend/out
   ```

4. **`frontend/next.config.js`** ga qo'shing:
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

5. **`frontend/package.json`** scripts'ga qo'shing:
   ```json
   {
     "scripts": {
       "dev": "next dev",
       "build": "next build",
       "start": "next start",
       "export": "next build && next export",
       "lint": "next lint"
     }
   }
   ```

6. **Deploy** → ✅ Done!

---

### **VARIANT 2: Frontend Web Service** ⭐⭐

Next.js'ni web service sifatida deploy qiling.

#### Render Dashboard'da:

1. **New** → **Web Service**
2. Repository: `https://github.com/Bahriddin2005/skillswap`
3. **Settings:**
   ```
   Name: skillswap-frontend
   Branch: main
   Root Directory: frontend
   Environment: Node
   Build Command: npm install && npm run build
   Start Command: npm start
   ```

4. **Deploy** → ✅ Done!

---

### **VARIANT 3: Backend + Frontend (Alohida)** ⭐

Backend va Frontend'ni alohida deploy qiling.

#### 1. Backend Service:

```
Name: skillswap-backend
Root Directory: backend
Environment: Python 3
Build Command: pip install -r requirements.txt && python manage.py collectstatic --noinput && python manage.py migrate --noinput
Start Command: gunicorn skillswap.wsgi:application --bind 0.0.0.0:$PORT --workers 2
```

**Environment Variables:**
```
DEBUG=False
SECRET_KEY=your-secret-key-here
ALLOWED_HOSTS=.onrender.com
CORS_ALLOWED_ORIGINS=https://skillswap-frontend.onrender.com
```

#### 2. Frontend Service:

```
Name: skillswap-frontend
Root Directory: frontend
Environment: Node
Build Command: npm install && npm run build
Start Command: npm start
```

**Environment Variables:**
```
NEXT_PUBLIC_API_URL=https://skillswap-backend.onrender.com
```

---

## 🔧 TEZKOR TUZATISH (Hozirgi Deploy)

Agar hozir deploy qilayotgan bo'lsangiz:

### 1. Render Dashboard'ga o'ting

### 2. Service Settings'ni oching

### 3. **Build Command**'ni o'zgartiring:
```bash
cd frontend && npm install && npm run build
```

### 4. **Start Command**'ni o'zgartiring:
```bash
cd frontend && npm start
```

### 5. **Manual Deploy** → ✅

---

## 📝 PACKAGE.JSON FIX

Root `package.json` ni o'zgartiring:

```json
{
  "name": "skillswap",
  "version": "1.0.0",
  "scripts": {
    "dev": "python3 start.py",
    "start": "cd frontend && npm start",
    "build": "cd frontend && npm install && npm run build",
    "install": "cd frontend && npm install"
  }
}
```

**Commit & Push:**
```bash
git add package.json
git commit -m "Fix: Update package.json for Render deployment"
git push origin main
```

**Render'da:** Auto-deploy boshlaydi → ✅

---

## ✅ NATIJA

Qaysi variant ishladi?

- **Variant 1:** Static site (Eng tez) ⚡
- **Variant 2:** Web service (Recommended) ⭐
- **Variant 3:** Full stack (Professional) 🚀

---

## 🐛 TROUBLESHOOTING

### Error: "npm: command not found"

**Yechim:** Environment'ni `Node` ga o'zgartiring.

### Error: "next: command not found"

**Yechim:** Build command'da `npm install` bor ekanligini tekshiring.

### Error: "Module not found"

**Yechim:** `frontend/node_modules` `.gitignore` da borligini tekshiring (kerak emas deploy'da).

---

## 📞 YORDAM

Agar ishlamasa:

1. Render Logs'ni ko'ring
2. Build Logs'ni tekshiring
3. Environment Variables to'g'ri ekanligini tasdiqlang

---

**Omad! 🚀✨**

