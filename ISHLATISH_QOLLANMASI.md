# 🎉 SkillSwap Platformasi - Foydalanish Qo'llanmasi

## ✅ Nima Ishlayapti

### 🎨 Frontend (http://localhost:3000)
- ✅ **Bosh sahifa** - Chiroyli animatsiyalar bilan
- ✅ **Login sahifa** - Kirish uchun (/login)
- ✅ **Register sahifa** - Ro'yxatdan o'tish uchun (/register)  
- ✅ **Dashboard** - Shaxsiy kabinet (/dashboard)

### 🔧 Backend (http://localhost:8000)
- ✅ Django REST API server
- ✅ Foydalanuvchi autentifikatsiyasi
- ✅ Ko'nikmalar boshqaruvi
- ✅ Swap so'rovlari
- ✅ Baholar va sharhlar

---

## 🚀 Boshlash

### 1. Brauzeringizni Yangilang
Sahifani to'liq yangilash uchun:
- **Mac**: `Cmd + Shift + R`
- **Windows/Linux**: `Ctrl + Shift + R`

### 2. Ro'yxatdan O'ting
1. http://localhost:3000 ga o'ting
2. "Get Started" tugmasini bosing
3. Formani to'ldiring:
   - To'liq ism
   - Email
   - Manzil (ixtiyoriy)
   - Parol (8+ belgi)
   - Parolni takrorlang

### 3. Dashboard'ni Ko'ring
Ro'yxatdan o'tganingizdan keyin avtomatik ravishda Dashboard'ga o'tasiz va ko'rasiz:
- Sizning Skill Credits (5 ta boshlanish uchun)
- O'rgatilgan va o'rganilgan swap'lar soni
- Reytingingiz
- Tezkor havolalar (Skills, Explore, Swaps)

---

## 📱 Sahifalar

### Bosh Sahifa (/)
**Nima bor:**
- Chiroyli gradient fon
- Statistika (10,000+ users, 50,000+ skills, 95% success rate)
- "Login" va "Get Started" tugmalari
- "Start Swapping" va "Learn More" tugmalari

**Tugmalar:**
- **Login** → `/login` sahifasiga
- **Get Started** → `/register` sahifasiga
- **Start Swapping** → `/register` sahifasiga
- **Learn More** → Sahifaning pastki qismiga scroll qiladi

### Login Sahifa (/login)
**Forma:**
- Email (majburiy)
- Parol (kamida 6 belgi)

**Xatoliklar o'zbek tilida:**
- "Email kiritish shart"
- "Noto'g'ri email format"
- "Parol kiritish shart"

### Register Sahifa (/register)
**Forma:**
- To'liq ism (majburiy)
- Email (majburiy)
- Manzil (ixtiyoriy)
- Parol (kamida 8 belgi)
- Parolni tasdiqlash

**Xatoliklar o'zbek tilida:**
- "Ism kiritish shart"
- "Parollar mos kelmayapti"

### Dashboard (/dashboard)
**Ko'rinish:**
- Salomlash xabari
- 4 ta statistika karta:
  - Skill Credits (ko'k)
  - O'rgatilgan (yashil)
  - O'rganilgan (binafsha)
  - Reyting (sariq)
- Tezkor amallar
- "Boshlash uchun" qo'llanma

---

## 🔧 API Test Qilish

### 1. Ro'yxatdan O'tish (API orqali)
```bash
curl -X POST http://localhost:8000/api/auth/register/ \
  -H "Content-Type: application/json" \
  -d '{
    "email": "test@example.com",
    "full_name": "Test Foydalanuvchi",
    "password": "testparol123",
    "password2": "testparol123"
  }'
```

### 2. Kirish (API orqali)
```bash
curl -X POST http://localhost:8000/api/auth/login/ \
  -H "Content-Type: application/json" \
  -d '{
    "email": "test@example.com",
    "password": "testparol123"
  }'
```

### 3. Profilni Ko'rish (Token bilan)
```bash
curl http://localhost:8000/api/auth/profile/ \
  -H "Authorization: Bearer SIZNING_TOKEN_INGIZ"
```

---

## 🎨 Ranglama va Dizayn

**Asosiy Ranglar:**
- **Primary (Ko'k)**: `#2563eb`
- **Accent (Sariq)**: `#fbbf24`
- **Oq**: Header tugmalari va kartalar uchun

**Fontlar:**
- **Inter** - barcha matn uchun
- **Bold** - sarlavhalar uchun
- **Regular** - oddiy matn uchun

---

## ⚠️ Muammolarni Hal Qilish

### Sahifa Yangilanmayapti
**Yechim:**
```bash
# Mac
Cmd + Shift + R

# Windows/Linux  
Ctrl + Shift + R
```

### Tugmalar Ishlamayapti
**Yechim:**
1. Brauzer konsolini oching (F12)
2. Xatolarni tekshiring
3. Sahifani qayta yuklang

### Server Ishlamayapti
**Frontend:**
```bash
cd frontend
npm run dev
```

**Backend:**
```bash
cd backend
source venv/bin/activate
python manage.py runserver
```

### "404 Not Found" Xatosi
Bu normal - ayrim sahifalar hali yaratilmagan:
- `/skills` - Ko'nikmalar sahifasi
- `/explore` - Kashf qilish sahifasi
- `/swaps` - Swap'lar sahifasi

Ular keyinroq qo'shiladi.

---

## 📊 Nimalar Tayyor

✅ **To'liq ishlaydi:**
- Landing page
- Login/Register
- Dashboard
- API authentication
- Ma'lumotlar bazasi
- Skills API
- Swaps API
- Reviews API

⚠️ **Vaqtincha o'chirilgan:**
- Real-time chat (Channels kerak)
- AI matching (numpy/scikit-learn kerak)
- Celery tasks (Redis kerak)

---

## 🎯 Keyingi Qadamlar

1. **Ko'nikmalar Sahifasini Yaratish** (`/skills`)
2. **Kashf Qilish Sahifasini Yaratish** (`/explore`)
3. **Swap'lar Sahifasini Yaratish** (`/swaps`)
4. **Real-time Chat Qo'shish**
5. **AI Matching Yoqish**

---

## 💡 Maslahatlar

### Brauzerda Sinab Ko'ring:

1. **Bosh Sahifa**
   - Barcha tugmalarni bosing
   - Scroll qilib pastga tushing
   - Animatsiyalarni ko'ring

2. **Register**
   - Yangi akkaunt yarating
   - Formada xatolik tekshiruvini ko'ring
   - Dashboard'ga o'ting

3. **Dashboard**
   - Statistikangizni ko'ring
   - Tezkor amallarni sinab ko'ring
   - Chiqish tugmasini bosing

4. **Login**
   - Email va parol bilan kiring
   - Yana dashboard'ga o'ting

---

## 📞 Yordam

**Xatoliklar:**
- Backend terminalni tekshiring
- Frontend terminalni tekshiring
- Brauzer konsolini oching (F12)

**Dokumentatsiya:**
- `README.md` - Umumiy ma'lumot
- `QUICKSTART.md` - Tez boshlanish
- `API_DOCUMENTATION.md` - API hujjatlari
- `RUNNING_NOW.md` - Hozir ishlab turgan narsa

---

## 🎊 Tayyor!

Sizning SkillSwap platformangiz to'liq ishlayapti va foydalanishga tayyor!

**Xursand bo'ling va ko'nikmalar almashishni boshlang!** 🚀

---

**Savollar bo'lsa:**
- API hujjatlarini ko'ring: http://localhost:8000/api/docs/
- Backend loglarni tekshiring
- Terminal xatolarini o'qing

