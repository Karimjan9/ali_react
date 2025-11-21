# 🚀 Deploy - Oddiy Usul (Development Server)

## ⚠️ MUHIM OGOHLANTIRISH

`python manage.py runserver` **faqat development** uchun!

Production uchun **gunicorn** tavsiya etiladi!

---

## VARIANT 1: Development Server (Oddiy) ⚡

### **Backend Service:**

```
Name: skillswap-backend

Environment: Python 3

Root Directory: backend

Build Command:
pip install -r requirements-render.txt && python manage.py collectstatic --noinput && python manage.py migrate --noinput

Start Command:
python manage.py runserver 0.0.0.0:$PORT

Environment Variables:
DEBUG=True
SECRET_KEY=your-secret-key
ALLOWED_HOSTS=.onrender.com
CORS_ALLOWED_ORIGINS=https://your-frontend-url.onrender.com
```

### ⚠️ Muammolar:

- ❌ Sekin (single-threaded)
- ❌ Xavfsiz emas (production uchun)
- ❌ Scale bo'lmaydi
- ❌ Crash bo'lsa restart yo'q

---

## VARIANT 2: Gunicorn (Production) ⭐

### **Backend Service:**

```
Name: skillswap-backend

Environment: Python 3

Root Directory: backend

Build Command:
pip install -r requirements-render.txt && python manage.py collectstatic --noinput && python manage.py migrate --noinput

Start Command:
gunicorn skillswap.wsgi:application --bind 0.0.0.0:$PORT --workers 2

Environment Variables:
DEBUG=False
SECRET_KEY=your-secret-key
ALLOWED_HOSTS=.onrender.com
CORS_ALLOWED_ORIGINS=https://your-frontend-url.onrender.com
```

### ✅ Advantages:

- ✅ Tez (multi-process)
- ✅ Xavfsiz
- ✅ Production-ready
- ✅ Auto-restart

---

## Comparison

| Feature | runserver | gunicorn |
|---------|-----------|----------|
| Speed | Sekin ❌ | Tez ✅ |
| Security | Kam ❌ | Yaxshi ✅ |
| Workers | 1 | 2+ ✅ |
| Production | ❌ No | ✅ Yes |
| **Tavsiya** | ❌ | **✅** |

---

## Agar Oddiy Usul Kerak Bo'lsa

### Backend settings.py'da:

```python
# Allow runserver in production (not recommended!)
DEBUG = True  # or use env variable

ALLOWED_HOSTS = ['*']  # Allow all hosts
```

### Start Command:

```bash
python manage.py runserver 0.0.0.0:$PORT --noreload
```

**Flags:**
- `0.0.0.0` - All interfaces
- `$PORT` - Render's dynamic port
- `--noreload` - Disable auto-reload

---

## TAVSIYA

**Ishlatmang:** `runserver` production'da  
**Ishlating:** `gunicorn` production uchun

**Nega?**
1. Security
2. Performance  
3. Reliability
4. Industry standard

---

## Tezkor Taqqoslash

**Development (Local):**
```bash
python manage.py runserver
```

**Production (Render):**
```bash
gunicorn skillswap.wsgi:application --bind 0.0.0.0:$PORT
```

---

**Tavsiya: Gunicorn ishlatting!** ⭐

