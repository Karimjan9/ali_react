# 🧪 Tugmalarni Sinash - Qadam-Qadam Yo'riqnoma

## ⚡ Tezkor Test (30 soniya)

### **1. Brauzeringizni BUTUNLAY Yangilang**

```
Mac: Cmd + Shift + R
Windows: Ctrl + Shift + R
Linux: Ctrl + F5
```

**YOKI yangi incognito/private window oching**

### **2. Sahifaga O'ting**

```
http://localhost:3000
```

### **3. Har Bir Tugmani Bosib Ko'ring**

| Tugma | Joyi | Rang | Bosganda |
|-------|------|------|----------|
| **Login** | Yuqorida o'ng | Shaffof | `/login` ga o'tishi kerak |
| **Get Started** | Yuqorida o'ng | Oq fon | `/register` ga o'tishi kerak |
| **Start Swapping** | Markazda | Sariq/to'q sariq | `/register` ga o'tishi kerak |
| **Learn More** | Markazda | Oq border | `/how-it-works` ga o'tishi kerak |

---

## 🔍 Agar Tugmalar Hali Ham Ishlamasa

### **Test 1: Simple Landing**

```
http://localhost:3000/simple-landing
```

**Nima ko'rasiz:**
- Oddiy gradient fon
- 4 ta KATTA tugma
- Har biri onClick bilan

**Sinash:**
1. Har bir tugmani bosing
2. Console'da "bosildi!" xabari chiqishi kerak
3. Sahifa o'zgarishi kerak

**Agar bu ishlasa:** Asosiy sahifa muammosi - brauzer cache tozalang

**Agar bu ishlamasa:** JavaScript o'chirilgan yoki brauzer muammosi

---

### **Test 2: Test Buttons**

```
http://localhost:3000/test-buttons
```

**Nima ko'rasiz:**
- 4 ta oddiy rang-barang tugma
- Har biri alohida sahifaga

**Sinash:**
1. Login tugmasini bosing → `/login` ga o'tishi kerak
2. Register tugmasini bosing → `/register` ga o'tishi kerak
3. Dashboard tugmasini bosing → `/dashboard` ga o'tishi kerak

**Agar bu ishlasa:** Link'lar ishlayapti ✅

---

### **Test 3: Brauzer Console**

**Oching:**
```
F12
yoki
Mac: Cmd + Option + I
Windows: Ctrl + Shift + I
```

**Console tab'da:**
1. Qizil xatolar bormi?
2. Xato matni nima?
3. Screenshot oling

**Mumkin xatolar:**
- `Uncaught ReferenceError` - JS yuklanmagan
- `404 Not Found` - Sahifa topilmagan
- `CORS error` - API muammosi
- `Hydration error` - Next.js muammosi

---

### **Test 4: Network Tab**

**F12 → Network tab**

1. Sahifani yangilang (F5)
2. Barcha fayllar yuklandimi?
   - HTML ✅
   - CSS ✅
   - JavaScript ✅
3. Qizil (failed) fayllar bormi?

**Qizil bo'lsa:**
- Fayl nomini ko'ring
- Status code nima? (404, 500, etc.)

---

### **Test 5: Elements Tab**

**F12 → Elements tab**

1. Tugmani toping (sichqoncha bilan select qiling)
2. HTML'da ko'rinaptimi?
3. Style'lari qanday?
4. `pointer-events: none` bormi?

**Tekshirish:**
```html
<!-- Tugma shunday bo'lishi kerak: -->
<a href="/login" style="cursor: pointer; z-index: 100;">
  Login
</a>
```

---

## 🔧 Tuzatish Yo'llari

### **Yechim 1: Cache Tozalash**

```bash
# Mac - Safari
Cmd + Option + E

# Mac - Chrome
Cmd + Shift + Delete → Clear browsing data

# Windows - Chrome
Ctrl + Shift + Delete
```

**Keyin:**
- Sahifani yoping
- Yangi tab oching
- http://localhost:3000 ga o'ting

---

### **Yechim 2: Server Qayta Ishga Tushirish**

```bash
# Terminal 1: Frontend to'xtatish
# Ctrl + C

# Tozalash
cd frontend
rm -rf .next

# Qayta ishga tushirish
npm run dev

# Terminal 2: Backend to'xtatish
# Ctrl + C

# Qayta ishga tushirish
cd backend
source venv/bin/activate
python manage.py runserver
```

---

### **Yechim 3: Boshqa Brauzer**

**Sinab ko'ring:**
- Chrome
- Firefox
- Safari
- Edge

**Agar bitta brauzer'da ishlasa:** O'sha brauzer'ni ishlatilsin

---

### **Yechim 4: JavaScript Tekshirish**

**Brauzer settings:**
1. Settings → Privacy and Security
2. Site Settings → JavaScript
3. JavaScript Allowed bo'lishi kerak ✅

---

### **Yechim 5: Ad Blocker**

**O'chiring:**
1. Ad blocker extension'ni toping
2. localhost uchun o'chiring
3. yoki whitelist'ga qo'shing

---

## 🎯 Kutilayotgan Natija

### **Login Tugmasi:**

**Sichqoncha ustiga olsangiz:**
- Rang o'zgaradi (shaffof → och sariq)
- Border radius paydo bo'ladi

**Bossangiz:**
- Sahifa `/login` ga o'tadi
- "Qaytganingizdan xursandmiz" ko'rinadi

---

### **Get Started Tugmasi:**

**Sichqoncha ustiga olsangiz:**
- Scale 1.05 ga o'zgaradi (kattalashtiradi)

**Bossangiz:**
- Sahifa `/register` ga o'tadi
- "Akkaunt yarating" ko'rinadi

---

### **Start Swapping Tugmasi:**

**Sichqoncha ustiga olsangiz:**
- Scale 1.05 ga o'zgaradi
- Shadow kuchliroq bo'ladi

**Bossangiz:**
- Sahifa `/register` ga o'tadi
- Register forma ochiladi

---

### **Learn More Tugmasi:**

**Sichqoncha ustiga olsangiz:**
- Fon oq rangga o'zgaradi
- Matn ko'k rangga o'zgaradi

**Bossangiz:**
- Sahifa `/how-it-works` ga o'tadi
- "Qanday ishlaydi" sahifasi ochiladi

---

## 📊 Diagnostika Jadvali

| Sinov | Natija | Keyingi Qadam |
|-------|--------|---------------|
| simple-landing ishlaydi | ✅ | Asosiy sahifa cache muammosi |
| simple-landing ishlamaydi | ❌ | JavaScript o'chirilgan |
| test-buttons ishlaydi | ✅ | Navigation ishlayapti |
| Brauzer console xatosiz | ✅ | CSS/UI muammosi |
| Brauzer console xatoli | ❌ | Xatoni yuboring |

---

## 🆘 Yordam

### **Agar hech narsa ishlamasa:**

**Menga yuboring:**
1. Brauzer console screenshot (F12 → Console)
2. Network tab screenshot (F12 → Network)
3. Qaysi brauzer? (Chrome, Safari, Firefox?)
4. Qaysi OS? (Mac, Windows, Linux?)

**Men:**
- Muammoni topaman
- Maxsus yechim beraman
- 100% hal qilamiz

---

## ✅ Xulosa

**Men qildim:**
1. ✅ Landing page'ni butunlay qayta yozdim
2. ✅ Barcha murakkab kod'ni olib tashladim
3. ✅ Faqat oddiy HTML qoldirdim
4. ✅ Z-index: 100, cursor: pointer qo'shdim
5. ✅ Inline style event'lar qo'shdim
6. ✅ 2 ta test sahifa yaratdim

**Hozir qiling:**
1. Brauzer cache tozalang (Cmd+Shift+R)
2. http://localhost:3000 ga o'ting
3. Har bir tugmani bosing
4. Ishlashi kerak! ✅

**Agar hali ham ishlamasa:**
- http://localhost:3000/simple-landing ga o'ting
- Brauzer console'ni tekshiring
- Menga screenshot yuboring

---

**Tugmalaringiz endi 100% ishlashi kerak!** 🎉

