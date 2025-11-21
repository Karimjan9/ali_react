# 🚀 SkillSwap - Ishga Tushirish Qo'llanmasi

## 📋 Umumiy Ma'lumot

SkillSwap platformasini **bitta buyruq bilan** frontend va backend serverlarini birga ishga tushirishingiz mumkin!

---

## 🎯 Tez Ishga Tushirish

### **Variant 1: Python Script (Tavsiya etiladi - Barcha platformalar)**

```bash
python3 start.py
```

yoki

```bash
npm run dev
```

### **Variant 2: Bash Script (Mac/Linux)**

```bash
./start.sh
```

yoki

```bash
bash start.sh
```

### **Variant 3: Batch File (Windows)**

```cmd
start.bat
```

yoki

```cmd
npm run start:windows
```

---

## 📦 Birinchi Marta O'rnatish

### **1️⃣ Backend O'rnatish**

```bash
cd backend
python3 -m venv venv
source venv/bin/activate  # Mac/Linux
# yoki
venv\Scripts\activate.bat  # Windows

pip install -r requirements.txt
python manage.py migrate
python manage.py createsuperuser  # Admin yaratish (ixtiyoriy)
cd ..
```

### **2️⃣ Frontend O'rnatish**

```bash
cd frontend
npm install
cd ..
```

### **3️⃣ Avtomatik O'rnatish (Barcha dependencies)**

```bash
npm run setup
```

---

## 🎮 Barcha Mavjud Buyruqlar

| Buyruq | Tavsif |
|--------|--------|
| `npm run dev` | Python script bilan ishga tushirish (tavsiya) |
| `npm run start` | Python script bilan ishga tushirish |
| `npm run start:bash` | Bash script bilan ishga tushirish |
| `npm run start:windows` | Windows batch file |
| `npm run setup` | Barcha dependencies'larni o'rnatish |
| `npm run frontend` | Faqat frontend |
| `npm run backend` | Faqat backend |
| `npm run migrate` | Database migration |
| `npm run test` | Backend testlarni ishga tushirish |
| `./start.sh` | Bash script (Mac/Linux) |
| `python3 start.py` | Python script (Universal) |
| `start.bat` | Windows batch file |

---

## 🌐 Serverlar

Muvaffaqiyatli ishga tushgandan keyin:

| Servis | URL | Tavsif |
|--------|-----|--------|
| **Frontend** | http://localhost:3000 | Next.js ilovasi |
| **Backend** | http://localhost:8000 | Django REST API |
| **API Docs** | http://localhost:8000/api/docs/ | Swagger dokumentatsiya |
| **Admin Panel** | http://localhost:8000/admin/ | Django admin |

---

## 🛑 To'xtatish

### **Python/Bash Script**

```
Ctrl+C (Terminal'da)
```

### **Windows Batch File**

Har bir ochilgan terminal oynasida `Ctrl+C` bosing.

---

## 🔧 Muammolarni Hal Qilish

### **Virtual Environment topilmadi**

```bash
cd backend
python3 -m venv venv
source venv/bin/activate
pip install -r requirements.txt
cd ..
```

### **Node modules topilmadi**

```bash
cd frontend
npm install
cd ..
```

### **Port band (8000 yoki 3000)**

**Backend (8000):**
```bash
# Mac/Linux
lsof -ti:8000 | xargs kill -9

# Windows
netstat -ano | findstr :8000
taskkill /PID <PID> /F
```

**Frontend (3000):**
```bash
# Mac/Linux
lsof -ti:3000 | xargs kill -9

# Windows
netstat -ano | findstr :3000
taskkill /PID <PID> /F
```

### **Permission denied (Mac/Linux)**

```bash
chmod +x start.sh
chmod +x start.py
```

---

## 📁 Loyiha Strukturasi

```
skillswap/
├── start.sh              # Bash script (Mac/Linux)
├── start.bat             # Batch file (Windows)
├── start.py              # Python script (Universal)
├── package.json          # Root package.json (npm commands)
├── START_GUIDE.md        # Bu fayl
├── backend/
│   ├── venv/             # Virtual environment
│   ├── manage.py
│   ├── requirements.txt
│   └── ...
└── frontend/
    ├── node_modules/
    ├── package.json
    └── ...
```

---

## 🎨 Funksiyalar

### **start.py (Python Script)**
- ✅ Cross-platform (Mac, Linux, Windows)
- ✅ Rangli terminal output
- ✅ Avtomatik process management
- ✅ Graceful shutdown (Ctrl+C)
- ✅ Error handling

### **start.sh (Bash Script)**
- ✅ Mac/Linux uchun optimallashtirilgan
- ✅ Rangli output
- ✅ Background processes
- ✅ Cleanup on exit

### **start.bat (Windows Batch)**
- ✅ Windows uchun native
- ✅ Alohida terminal oynalari
- ✅ Oddiy interfeys

---

## 💡 Maslahatlar

1. **Python script'ni ishlating** - Bu eng universal va ishonchli usul
2. **npm run dev** - Eng qisqa va oson buyruq
3. **Birinchi marta** - `npm run setup` bilan barcha dependencies'larni o'rnating
4. **Port band bo'lsa** - Eski processlarni to'xtating (yuqorida ko'rsatilgan)

---

## 🎬 Misol - Boshlashdan Tugashgacha

```bash
# 1. Loyihani clone qiling
git clone <repository-url>
cd skillswap

# 2. Dependencies'larni o'rnating
npm run setup

# 3. Database migration
npm run migrate

# 4. Ishga tushiring!
npm run dev

# 5. Brauzerda oching
# http://localhost:3000
```

---

## 📞 Yordam

Muammo bo'lsa:

1. **Loglarni tekshiring** - Terminal'da xatoliklar ko'rinadi
2. **Portlarni tekshiring** - 3000 va 8000 portlar bo'sh bo'lishi kerak
3. **Dependencies** - `npm run setup` ishlatib ko'ring
4. **Virtual environment** - Backend'da venv faolmi?

---

## 🎉 Tayyor!

Endi siz SkillSwap platformasini **bitta buyruq** bilan ishga tushirishingiz mumkin!

```bash
npm run dev
```

**Baxtli kodlash! 🚀**

