# 🔄 Swap Funksiyasi - To'liq Qo'llanma

## ✅ Nima Qo'shildi

### **1. SwapRequestModal Komponenti**

**Fayl:** `src/components/SwapRequestModal.tsx`

**Xususiyatlar:**
- ✅ To'liq forma swap taklif qilish uchun
- ✅ O'zbek tilida barcha matnlar
- ✅ Chiroyli gradient header
- ✅ Almashish xulosasi
- ✅ Validation
- ✅ Success alert

---

## 🎯 Qanday Ishlaydi

### **Qadam 1: Explore Sahifasiga O'ting**

```
http://localhost:3000/explore
```

**Ko'rasiz:**
- 6 ta ko'nikma kartasi
- Har birida:
  - Ko'nikma nomi
  - Tavsif
  - Daraja (Expert, Advanced, Intermediate)
  - AI ball
  - Reyting
  - O'rgatuvchi ismi

---

### **Qadam 2: Ko'nikma Kartasini Bosing**

**Masalan:**
- Machine Learning (Sardor Rahimov)
- UI/UX Design (Madina Toshmatova)
- English Speaking (Dilnoza Ergasheva)
- DevOps (Bobur Salimov)
- Data Science (Zarina Usmonova)
- Mobile Development (Alisher Karimov)

**Bosganda:**
- ✅ Modal ochiladi (ekranning o'rtasida)
- ✅ Orqa fon qorayadi
- ✅ Tanlangan ko'nikma ko'rinadi

---

### **Qadam 3: Modal'da Formani To'ldiring**

**Modal ichida:**

#### A) **Siz O'rganmoqchi Bo'lgan Ko'nikma** (Avtomatik)
```
Ko'k quti ichida:
- Ko'nikma nomi
- Tavsif
- AI ball
```

#### B) **Almashish Ikon** 🔄
```
O'rtada katta strelka (yuqoridan pastga)
```

#### C) **Siz O'rgatadigan Ko'nikma** (Tanlang)
```
Dropdown:
- Python Programming (advanced)
- JavaScript (intermediate)
- React (advanced)
```

**Tanlang:** Python Programming

#### D) **Sessiya Davomiyligi**
```
Dropdown:
- 30 daqiqa
- 1 soat ✓ (default)
- 1.5 soat
- 2 soat
```

#### E) **Taklif Qilingan Sana/Vaqt** (Ixtiyoriy)
```
Date/Time picker:
Bugun yoki ertaga vaqt tanlang
Masalan: 2025-11-08 14:00
```

#### F) **Xabar** (Ixtiyoriy)
```
Textarea:
"Salom! Men Machine Learning o'rganmoqchiman. 
Men sizga Python dasturlashni o'rgataman."
```

#### G) **Almashish Xulosasi** (Yashil quti)
```
Ko'rinadi:
- Siz o'rganasiz: Machine Learning
- Siz o'rgatasiz: Python Programming
- Davomiyligi: 60 daqiqa
- Sherik: Sardor Rahimov
```

---

### **Qadam 4: Swap Taklif Qilish**

**"Swap Taklif Qilish" Tugmasini Bosing**

**Nima bo'ladi:**
1. ✅ Alert chiqadi: "✅ Swap taklifi yuborildi! Javob kutib turing."
2. ✅ Modal yopiladi
3. ✅ Explore sahifasiga qaytasiz
4. ✅ Console'da swap ma'lumotlari ko'rinadi

**Console'da (F12 → Console):**
```javascript
Swap Request: {
  skill_requested: 10,
  skill_offered: 1,
  message: "Salom! Men Machine Learning...",
  duration_minutes: 60,
  proposed_date: "2025-11-08T14:00",
  receiver: 5
}
```

---

## 🎨 Modal Dizayni

### **Header (Gradient)**
- Rang: Ko'k → Sariq gradient
- Matn: "Swap Taklif Qilish"
- Kichik matn: Sherik ismi
- X tugmasi o'ng tomonda

### **Body (Oq fon)**
- Ko'k quti: Tanlangan ko'nikma
- Strelka ikon: Almashish belgisi
- Formalar: Input/select/textarea
- Yashil quti: Xulosa

### **Footer**
- Katta tugma: "Swap Taklif Qilish" (ko'k)
- Kichik tugma: "Bekor Qilish" (kulrang)
- Kichik matn: Eslatma

---

## 💻 Kod Misoli

### **Explore Sahifada:**

```tsx
<SkillCard 
  skill={skill}
  onClick={() => {
    setSelectedSkill(skill);
    setShowSwapModal(true);
  }}
/>
```

### **Modal:**

```tsx
{showSwapModal && selectedSkill && (
  <SwapRequestModal
    skill={selectedSkill}
    onClose={() => {
      setShowSwapModal(false);
      setSelectedSkill(null);
    }}
  />
)}
```

---

## 🔧 Real API Bilan Ishlash

### **Hozir (Demo):**
```tsx
console.log('Swap Request:', data);
alert('✅ Swap taklifi yuborildi!');
```

### **Keyinroq (Real API):**

Modal ichida `handleSubmit` funksiyasini yangilang:

```tsx
const handleSubmit = async (e) => {
  e.preventDefault();
  
  try {
    const response = await swapsAPI.createSwap({
      receiver: skill.user_details.id,
      skill_offered: selectedMySkill,
      skill_requested: skill.id,
      message,
      duration_minutes: duration,
      proposed_date: proposedDate,
      credits_amount: 1.0
    });
    
    toast.success('✅ Swap taklifi yuborildi!');
    router.push('/swaps');
  } catch (error) {
    toast.error('Xatolik yuz berdi. Qaytadan urinib ko\'ring.');
  }
};
```

---

## 🧪 Test Qilish (Qadam-Qadam)

### **Test 1: Modal Ochilish**

```
1. http://localhost:3000/explore ga o'ting
2. "Machine Learning" kartasini bosing
3. ✅ Modal ochilishi kerak
4. ✅ "Swap Taklif Qilish" sarlavha ko'rinishi kerak
5. ✅ "Machine Learning" ma'lumotlari yuqorida
```

### **Test 2: Forma To'ldirish**

```
1. Modal ochiq
2. "Siz o'rgatadigan ko'nikma" dropdown'ni oching
3. ✅ 3 ta variant ko'rinadi:
   - Python Programming
   - JavaScript
   - React
4. "Python Programming" tanlang ✅
5. Davomiyligi: "1 soat" qoldiring
6. Sana: Bugungi yoki ertangi kun tanlang
7. Xabar: Bir necha so'z yozing
```

### **Test 3: Xulosa Ko'rish**

```
1. Pastda yashil qutini toping
2. ✅ Ko'rinadi:
   - Siz o'rganasiz: Machine Learning
   - Siz o'rgatasiz: Python Programming
   - Davomiyligi: 60 daqiqa
   - Sherik: Sardor Rahimov
```

### **Test 4: Yuborish**

```
1. "Swap Taklif Qilish" tugmasini bosing
2. ✅ Alert chiqadi: "Swap taklifi yuborildi!"
3. ✅ Modal yopiladi
4. ✅ Explore sahifasiga qaytasiz
5. F12 → Console:
   ✅ "Swap Request: {...}" ko'rinadi
```

### **Test 5: Bekor Qilish**

```
1. Boshqa kartani bosing
2. Modal ochiladi
3. "Bekor Qilish" tugmasini bosing ✅
4. Modal yopiladi
5. Hech narsa yuborilmaydi

yoki

1. Modal ochiq
2. X tugmasini bosing (yuqorida o'ng)
3. ✅ Modal yopiladi
```

---

## 📱 Barcha Ko'nikmalar

Explore sahifasida 6 ta ko'nikma:

| # | Ko'nikma | Sherik | Daraja | Ball |
|---|----------|--------|--------|------|
| 1 | Machine Learning | Sardor Rahimov | Expert | 92 |
| 2 | UI/UX Design | Madina Toshmatova | Advanced | 88 |
| 3 | DevOps | Bobur Salimov | Advanced | 85 |
| 4 | Data Science | Zarina Usmonova | Intermediate | 75 |
| 5 | Mobile Development | Alisher Karimov | Advanced | 82 |
| 6 | English Speaking | Dilnoza Ergasheva | Expert | 95 |

**Har birini bosing - Modal ochiladi!** ✅

---

## 🎊 Xulosa

✅ **Ko'nikma kartalarini bosish ishlaydi**
✅ **Swap modal ochiladi**
✅ **Forma to'liq va o'zbekcha**
✅ **Validation ishlaydi**
✅ **Success alert ko'rinadi**
✅ **Console'da log chiqadi**

**Real API bilan birlashtirilganda:**
- Swap request yaratiladi
- `/swaps` sahifasiga o'tasiz
- Javob kutasiz
- Email bildirishnoma olasiz

---

## 🚀 HOZIR SINAB KO'RING!

```
1. Brauzer: Cmd + Shift + R
2. URL: http://localhost:3000/explore
3. Biror kartani bosing!
4. Modal ochiladi! 🎉
```

**Swap funksiyasi to'liq tayyor va ishlaydi!** ✅

