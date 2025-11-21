# 🚀 SKILLSWAP - QUICK START GUIDE

## ⚡ BITTA BUYRUQ BILAN ISHGA TUSHIRISH

### macOS / Linux:
```bash
./start.sh
```

### Windows:
```bash
start.bat
```

---

## 🎯 QANDAY ISHLAYDI:

1. ✅ Backend serverini ishga tushiradi (Port 8000)
2. ✅ Frontend serverini ishga tushiradi (Port 3000)
3. ✅ Avtomatik migrations run qiladi
4. ✅ Virtual environment faollashtiradi
5. ✅ Barcha dependencies o'rnatadi (agar kerak bo'lsa)
6. ✅ Background'da ishlaydi
7. ✅ Logs yozib boradi

---

## 🌐 SERVERLAR:

- **Backend:**  http://localhost:8000
- **Frontend:** http://localhost:3000

---

## 📝 LOGS KO'RISH:

### Backend logs:
```bash
tail -f logs/backend.log
```

### Frontend logs:
```bash
tail -f logs/frontend.log
```

### Barcha logs:
```bash
tail -f logs/*.log
```

---

## 🛑 TO'XTATISH:

### Bitta buyruq:
```bash
./stop.sh
```

### Yoki manual:
```bash
# Backend
lsof -ti:8000 | xargs kill -9

# Frontend
lsof -ti:3000 | xargs kill -9
```

---

## 🔍 STATUS TEKSHIRISH:

### Backend:
```bash
curl http://localhost:8000/api/
```

### Frontend:
```bash
curl http://localhost:3000
```

### Port status:
```bash
lsof -i:8000
lsof -i:3000
```

---

## 🚨 TROUBLESHOOTING:

### Port band bo'lsa:
```bash
./stop.sh
./start.sh
```

### Dependencies muammosi:
```bash
# Backend
cd backend
source venv/bin/activate
pip install -r requirements.txt

# Frontend
cd frontend
npm install
```

### Virtual environment muammosi:
```bash
cd backend
rm -rf venv
python3 -m venv venv
source venv/bin/activate
pip install -r requirements.txt
```

---

## 📂 FOLDER STRUCTURE:

```
skillswap/
├── start.sh           ← 🚀 START SCRIPT (macOS/Linux)
├── stop.sh            ← 🛑 STOP SCRIPT
├── start.bat          ← 🚀 START SCRIPT (Windows)
├── logs/              ← 📝 LOG FILES
│   ├── backend.log
│   └── frontend.log
├── backend/           ← 🔧 Django Backend
│   ├── venv/
│   ├── manage.py
│   └── ...
└── frontend/          ← ⚛️  Next.js Frontend
    ├── src/
    ├── package.json
    └── ...
```

---

## 💡 TIPS:

1. **Birinchi marta ishga tushirish:** 2-3 daqiqa vaqt ketishi mumkin (dependencies o'rnatiladi)
2. **Keyingi safar:** 5-10 soniya (tezkor)
3. **Logs:** `logs/` papkada saqlanadi
4. **Background:** Serverlar background'da ishlaydi
5. **Auto-restart:** Kerak bo'lsa `./stop.sh` va `./start.sh`

---

## 🎊 TAYYOR!

Ishga tushirish:
```bash
./start.sh
```

Browser'ni oching:
```
http://localhost:3000
```

---

**ENJOY CODING! 🚀✨**


