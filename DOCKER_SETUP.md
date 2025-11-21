# 🐳 Docker bilan Birlashtirish (1 Port)

## 🎯 Maqsad

Backend va Frontend'ni **bitta port**da (80) birlashtirish - professional production setup.

---

## ⚡ Tez Boshlash (3 daqiqa)

### **1. Docker O'rnatilganini Tekshiring**

```bash
docker --version
docker-compose --version
```

Agar yo'q bo'lsa:
- Mac: https://docs.docker.com/desktop/install/mac-install/
- Windows: https://docs.docker.com/desktop/install/windows-install/
- Linux: https://docs.docker.com/engine/install/

### **2. Birlashtirish va Ishga Tushirish**

```bash
cd /Users/macbookpro/Desktop/skillswap

# Barcha servislarni ishga tushirish
docker-compose up -d

# Build jarayonini kuzatish (birinchi marta 5-10 daqiqa)
docker-compose logs -f
```

### **3. Tayyor!**

```
Bitta URL: http://localhost

Bu URL avtomatik ravishda:
✅ Frontend sahifalarni ko'rsatadi (/)
✅ API so'rovlarini backend'ga yo'naltiradi (/api/)
✅ Admin panel (/admin/)
✅ Static files (/static/)
✅ Media files (/media/)
```

---

## 📦 Nima Ishga Tushadi

Docker Compose **5 ta servis** ishga tushiradi:

1. **PostgreSQL** (db)
   - Port: 5432
   - Database: skillswap
   - User: skillswap_user

2. **Redis** (redis)
   - Port: 6379
   - Cache va task queue uchun

3. **Django Backend** (backend)
   - Internal port: 8000
   - API endpoints

4. **Next.js Frontend** (frontend)
   - Internal port: 3000
   - Web interface

5. **Nginx** (nginx)
   - Public port: **80**
   - Reverse proxy
   - Traffic yo'naltirish

---

## 🔧 Docker Commands

### Ishga Tushirish

```bash
# Barcha servislarni ishga tushirish
docker-compose up -d

# Loglarni ko'rish
docker-compose logs -f

# Ma'lum servis logini ko'rish
docker-compose logs -f backend
docker-compose logs -f frontend
```

### To'xtatish

```bash
# Barcha servislarni to'xtatish
docker-compose down

# Volume'lar bilan birga (database tozalanadi)
docker-compose down -v
```

### Qayta Build Qilish

```bash
# Agar kod o'zgarsa, qayta build qiling
docker-compose build

# Yoki ma'lum servisni
docker-compose build backend
docker-compose build frontend
```

### Servislarni Restart Qilish

```bash
# Barcha servislar
docker-compose restart

# Ma'lum servis
docker-compose restart backend
```

### Container'ga Kirish

```bash
# Backend container'ga
docker-compose exec backend sh

# Frontend container'ga
docker-compose exec frontend sh

# Database'ga
docker-compose exec db psql -U skillswap_user -d skillswap
```

---

## 🎯 URL'lar

Docker bilan ishga tushgandan keyin:

```
Frontend: http://localhost
  - / → Landing page
  - /login → Login
  - /register → Register
  - /dashboard → Dashboard
  - /skills → Skills
  - /swaps → Swaps
  - /profile → Profile

Backend: http://localhost/api/
  - /api/docs/ → API Documentation
  - /api/auth/ → Auth endpoints
  - /api/skills/ → Skills endpoints
  - /api/swaps/ → Swaps endpoints

Admin: http://localhost/admin/

Static: http://localhost/static/
Media: http://localhost/media/
```

**Bitta port (80) - barcha narsa!** ✅

---

## 🔥 Afzalliklari

✅ **Bitta Port** - Faqat http://localhost
✅ **Professional** - Production'dagi kabi
✅ **Oson Deploy** - Docker image'larni istalgan joyga
✅ **Izolatsiya** - Har bir servis alohida container
✅ **Scalable** - Osongina scale qilish mumkin
✅ **Bir Buyruq** - `docker-compose up -d`

---

## 🛠️ Sozlash

### Environment Variables

`.env` fayl yarating:

```env
# Database
POSTGRES_DB=skillswap
POSTGRES_USER=skillswap_user
POSTGRES_PASSWORD=change-this-in-production

# Django
SECRET_KEY=your-very-long-secret-key
DEBUG=False
ALLOWED_HOSTS=localhost,127.0.0.1

# Frontend
NEXT_PUBLIC_API_URL=http://localhost
NEXT_PUBLIC_WS_URL=ws://localhost
```

### Migrations va Superuser

```bash
# Migrations
docker-compose exec backend python manage.py migrate

# Superuser yaratish
docker-compose exec backend python manage.py createsuperuser

# Skill categories qo'shish
docker-compose exec backend python manage.py shell
>>> from apps.skills.models import SkillCategory
>>> SkillCategory.objects.create(name='Programming', color='#3b82f6')
>>> exit()
```

---

## 📊 Monitoring

### Status Tekshirish

```bash
# Barcha container'lar
docker-compose ps

# Health check
docker-compose ps | grep "healthy"

# Resource usage
docker stats
```

### Logs

```bash
# Barcha loglar
docker-compose logs

# Real-time
docker-compose logs -f

# Oxirgi 100 ta qator
docker-compose logs --tail=100
```

---

## 🚨 Troubleshooting

### Port Band

```bash
# Port 80 ni band qilgan process topish
sudo lsof -i :80

# O'chirish
sudo kill -9 <PID>
```

### Database Connection Error

```bash
# Database health check
docker-compose exec db pg_isready -U skillswap_user

# Restart database
docker-compose restart db
```

### Build Errors

```bash
# Cache'siz build
docker-compose build --no-cache

# Barcha container va image'larni o'chirish
docker-compose down
docker system prune -a
docker-compose up -d
```

---

## 🎊 Xulosa

**Docker Compose bilan:**
- ✅ 1 buyruq: `docker-compose up -d`
- ✅ 1 port: http://localhost
- ✅ Professional setup
- ✅ Production ready
- ✅ Oson deploy

**Hozirgi development uchun:**
- Alohida port'larda ishlash (3000 va 8000) yaxshiroq
- Hot reload ishlaydi
- Tezroq development

**Production uchun:**
- Docker Compose ishlatilsin
- yoki Vercel (frontend) + Render (backend)

---

**Qaysi birini tanlaysiz?**

1. **Development** - Hozirgi setup (2 port) - Recommended ✅
2. **Docker** - Professional (1 port) - `docker-compose up -d`
3. **Production** - Vercel + Render - DEPLOYMENT.md

