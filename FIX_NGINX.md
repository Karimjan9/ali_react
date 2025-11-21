# 🔧 NGINX KONFIGURATSIYA TUZATISH

## ❌ MUAMMO

http://176.96.241.174 da boshqa sayt ko'rinayapti (Buxoro Bilimdonlar Maktabi - mytest sayti)

## ✅ YECHIM

Swapskil uchun alohida port (8080) ishlatish

---

## 📋 QADAM-BAQADAM

### 1. Serverga ulaning:

```bash
ssh baxadev@176.96.241.174
# Parol: Bahriddin0121
```

### 2. Nginx konfiguratsiyasini yarating:

```bash
sudo nano /etc/nginx/sites-available/swapskil
```

Quyidagi konfiguratsiyani qo'shing:

```nginx
# Swapskil Nginx Configuration
# Alohida port (8080) - boshqa saytlarga xalaqit qilmaydi

upstream swapskil_backend {
    server 127.0.0.1:8001;
    keepalive 64;
}

upstream swapskil_frontend {
    server 127.0.0.1:3001;
    keepalive 64;
}

server {
    listen 8080;
    server_name 176.96.241.174;

    client_max_body_size 20M;

    location / {
        proxy_pass http://swapskil_frontend;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection 'upgrade';
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
        proxy_cache_bypass $http_upgrade;
        proxy_read_timeout 300s;
        proxy_connect_timeout 75s;
    }

    location /api/ {
        proxy_pass http://swapskil_backend;
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
        proxy_read_timeout 300s;
        proxy_connect_timeout 75s;
    }

    location /admin/ {
        proxy_pass http://swapskil_backend;
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
    }

    location /static/ {
        alias /var/www/skillswap/backend/staticfiles/;
        expires 30d;
        add_header Cache-Control "public, immutable";
    }

    location /media/ {
        alias /var/www/skillswap/backend/media/;
        expires 30d;
        add_header Cache-Control "public, immutable";
    }

    add_header X-Frame-Options "SAMEORIGIN" always;
    add_header X-Content-Type-Options "nosniff" always;
    add_header X-XSS-Protection "1; mode=block" always;
}
```

**Ctrl+X, Y, Enter** - saqlash va chiqish

### 3. Symbolic link yarating:

```bash
sudo ln -s /etc/nginx/sites-available/swapskil /etc/nginx/sites-enabled/
```

### 4. Nginx ni test qiling:

```bash
sudo nginx -t
```

Agar "syntax is ok" ko'rsatilsa, davom eting.

### 5. Nginx ni qayta ishga tushiring:

```bash
sudo systemctl restart nginx
```

### 6. Firewall'da port oching (agar kerak bo'lsa):

```bash
sudo ufw allow 8080/tcp
```

### 7. PM2 statusini tekshiring:

```bash
pm2 status
```

Agar Swapskil ishlamayotgan bo'lsa:

```bash
cd ~/skillswap
pm2 start ecosystem.config.js
pm2 save
```

---

## 🌐 TEST QILING

Browser'da oching:
```
http://176.96.241.174:8080
```

Swapskil sayti ko'rinishi kerak!

---

## 📝 MUHIM ESKATUVLAR

- **Swapskil:** http://176.96.241.174:8080
- **mytest sayti:** http://176.96.241.174 (o'zgartirilmadi)
- **Frontend port:** 3001
- **Backend port:** 8001

---

## 🆘 MUAMMOLAR BO'LSA

### Sayt ko'rinmasa:

1. **PM2 statusini tekshiring:**
   ```bash
   pm2 status
   pm2 logs
   ```

2. **Portlarni tekshiring:**
   ```bash
   netstat -tulpn | grep :3001
   netstat -tulpn | grep :8001
   ```

3. **Nginx loglarini ko'ring:**
   ```bash
   sudo tail -f /var/log/nginx/error.log
   ```

4. **Nginx konfiguratsiyasini tekshiring:**
   ```bash
   sudo nginx -t
   sudo systemctl status nginx
   ```

---

## ✅ TAYYOR!

Endi Swapskil sayti http://176.96.241.174:8080 da ishlaydi va boshqa saytlarga xalaqit qilmaydi!

