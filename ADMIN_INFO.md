# 👨‍💼 SkillSwap - Admin Panel Ma'lumotlari

## 🔐 Admin Login

| Ma'lumot | Qiymat |
|----------|--------|
| **URL** | http://localhost:8000/admin/ |
| **Email** | baxadev@skillswap.com |
| **Parol** | baxadev0121 |
| **Username** | baxadev (email prefix) |

---

## 🚀 Admin Panelga Kirish

### 1️⃣ Serverni Ishga Tushiring

```bash
# Bitta buyruq bilan
npm run dev

# yoki alohida
cd backend
source venv/bin/activate
python manage.py runserver
```

### 2️⃣ Brauzerda Oching

```
http://localhost:8000/admin/
```

### 3️⃣ Login Qiling

- **Email:** baxadev@skillswap.com
- **Parol:** baxadev0121

---

## 📊 Admin Panelda Mavjud Bo'limlar

### **1. Authentication and Authorization**
- **Users** - Barcha foydalanuvchilar
  - ✅ Foydalanuvchilarni ko'rish, tahrirlash, o'chirish
  - ✅ Permissions berish/olish
  - ✅ Password o'zgartirish
  - ✅ Superuser status berish

### **2. Skills (Ko'nikmalar)**
- **Skill Categories** - Ko'nikma kategoriyalari
  - ✅ Yangi kategoriya qo'shish
  - ✅ Mavjud kategoriyalarni tahrirlash
  
- **User Skills** - Foydalanuvchi ko'nikmalari
  - ✅ Har bir user qanday ko'nikmalarga ega
  - ✅ Proficiency level (Beginner, Intermediate, Expert)
  - ✅ Can teach / Want to learn

- **Skill Endorsements** - Ko'nikma tasdiqlamalari
  - ✅ Kimlar kimlarni tasdiqlagan
  - ✅ Rating va comments

- **Portfolio Items** - Portfolio
  - ✅ Foydalanuvchilarning ishlari
  - ✅ Rasmlar, linklar, tavsif

### **3. Swaps (Almashinuvlar)**
- **Swap Requests** - Swap so'rovlari
  - ✅ Barcha swap requestlar
  - ✅ Status: Pending, Accepted, Rejected
  - ✅ Teacher va Learner ma'lumotlari

- **Swap Sessions** - Swap sessiyalar
  - ✅ Rejalashtirilgan sessiyalar
  - ✅ Date, time, duration
  - ✅ Status tracking

- **Reviews** - Baholar
  - ✅ Swap'lardan keyin qoldirilgan reviewlar
  - ✅ Rating va comments

### **4. Gamification (O'yin elementlari)**
- **Achievements** - Yutuqlar
  - ✅ Barcha mavjud yutuqlar
  - ✅ Icon, description, credit reward
  - ✅ Tier (Bronze, Silver, Gold, Platinum)

- **Daily Login Rewards** - Kunlik sovg'alar
  - ✅ Har bir user'ning streak'i
  - ✅ Last claim date
  - ✅ Total claimed days

- **Game Sessions** - O'yin sessiyalari
  - ✅ Spin wheel natijalari
  - ✅ Reward type va amount

- **Referrals** - Referral tizimi
  - ✅ Kimlar kimlarni taklif qilgan
  - ✅ Bonus kreditlar

- **Spin Wheel Config** - Spin wheel sozlamalari
  - ✅ Reward turlari va ehtimollari

### **5. Chat (Xabarlar)**
- **Chat Rooms** - Chat xonalar
  - ✅ Barcha chat roomlar
  - ✅ Participants
  - ✅ Related swap

- **Messages** - Xabarlar
  - ✅ Barcha yuborilgan xabarlar
  - ✅ Sender, content, timestamp

---

## 🛠️ Admin Panel Funksiyalari

### **Foydalanuvchilarni Boshqarish**

1. **Yangi User Yaratish**
   - Users → Add User
   - Email, Full Name, Password kiriting
   - Permissions tanlang

2. **User'ni Superuser Qilish**
   - Users → User tanlang
   - "Superuser status" checkbox'ni belgilang
   - Save

3. **User'ni O'chirish**
   - Users → User tanlang
   - Delete tugmasini bosing

### **Ko'nikmalarni Boshqarish**

1. **Yangi Kategoriya Qo'shish**
   - Skill Categories → Add Skill Category
   - Name, Description, Icon kiriting

2. **User Skill'larni Ko'rish**
   - User Skills → Filter by user
   - Can teach / Want to learn ko'rish

### **Swap'larni Monitoring**

1. **Barcha So'rovlarni Ko'rish**
   - Swap Requests → Filter by status
   - Pending, Accepted, Rejected

2. **Sessiyalarni Ko'rish**
   - Swap Sessions → Filter by date
   - Scheduled, Completed, Cancelled

### **Statistika**

1. **Dashboard**
   - Total users
   - Total swaps
   - Active swaps
   - Total skills

2. **Reports**
   - User activity
   - Most popular skills
   - Swap completion rate

---

## 🔒 Xavfsizlik

### **Parolni O'zgartirish**

```bash
cd backend
source venv/bin/activate
python manage.py changepassword baxadev@skillswap.com
```

### **Yangi Superuser Yaratish**

```bash
python manage.py createsuperuser
```

### **Permissions**

Admin panelda:
1. Users → User tanlang
2. Permissions bo'limida kerakli ruxsatlarni bering:
   - Staff status
   - Superuser status
   - Specific permissions (add, change, delete, view)

---

## 📋 Foydali Buyruqlar

### **Barcha Userlarni Ko'rish**

```bash
python manage.py shell
>>> from apps.users.models import User
>>> User.objects.all()
```

### **Superuserlarni Ko'rish**

```bash
python manage.py shell
>>> from apps.users.models import User
>>> User.objects.filter(is_superuser=True)
```

### **User Ma'lumotlarini O'zgartirish**

```bash
python manage.py shell
>>> from apps.users.models import User
>>> user = User.objects.get(email='baxadev@skillswap.com')
>>> user.full_name = 'Yangi Ism'
>>> user.save()
```

---

## 🎨 Admin Panel'ni Customize Qilish

### **Title va Header**

`backend/skillswap/urls.py` faylida:

```python
admin.site.site_header = "SkillSwap Administration"
admin.site.site_title = "SkillSwap Admin Portal"
admin.site.index_title = "Welcome to SkillSwap Admin"
```

### **Model'larni Register Qilish**

`backend/apps/*/admin.py` fayllarida:

```python
from django.contrib import admin
from .models import MyModel

@admin.register(MyModel)
class MyModelAdmin(admin.ModelAdmin):
    list_display = ['field1', 'field2', 'field3']
    list_filter = ['field1', 'field2']
    search_fields = ['field1', 'field2']
```

---

## 💡 Maslahatlar

1. **Doimiy Parolni O'zgartiring**
   - Xavfsizlik uchun `baxadev0121` parolni o'zgartiring

2. **2FA (Two-Factor Authentication)**
   - `django-otp` paketini o'rnating
   - Qo'shimcha xavfsizlik qatlami

3. **Loglarni Monitoring**
   - Django admin logs'ni tekshiring
   - User → Log entries

4. **Backup**
   - Doimiy database backup oling
   - `python manage.py dumpdata > backup.json`

5. **Limited Access**
   - Har bir admin user uchun faqat kerakli permissions

---

## 🎯 Tez Havolalar

| Sahifa | URL |
|--------|-----|
| **Admin Home** | http://localhost:8000/admin/ |
| **Users** | http://localhost:8000/admin/users/user/ |
| **Skills** | http://localhost:8000/admin/skills/ |
| **Swaps** | http://localhost:8000/admin/swaps/ |
| **Gamification** | http://localhost:8000/admin/gamification/ |
| **API Docs** | http://localhost:8000/api/docs/ |

---

## 📞 Yordam

Muammo bo'lsa:

1. **Password unutdingizmi?**
   ```bash
   python manage.py changepassword baxadev@skillswap.com
   ```

2. **Admin panelga kirib bo'lmayaptimi?**
   - User superuser ekanligini tekshiring
   - Backend serveri ishlab turganini tekshiring

3. **Xatolik?**
   - Backend logs'ni tekshiring
   - Browser console'ni tekshiring (F12)

---

## 🎉 Tayyor!

Admin panel tayyor va ishlaydi!

**URL:** http://localhost:8000/admin/  
**Email:** baxadev@skillswap.com  
**Parol:** baxadev0121  

**Baxtli boshqaruv! 👨‍💼**

