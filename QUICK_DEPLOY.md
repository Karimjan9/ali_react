# ⚡ TEZKOR DEPLOYMENT QO'LLANMASI

Bu qisqa qo'llanma - eng tez usul!

---

## 🚀 1-QADAM: SERVERGA ULASH

```bash
ssh root@your-server-ip
```

---

## 📦 2-QADAM: KERAKLI DASTURLARNI O'RNATISH

```bash
# Sistemani yangilash
sudo apt update && sudo apt upgrade -y

# Node.js
curl -fsSL https://deb.nodesource.com/setup_18.x | sudo -E bash -
sudo apt install -y nodejs

# Python
sudo apt install -y python3 python3-pip python3-venv

# Nginx
sudo apt install -y nginx

# PM2
sudo npm install -g pm2

# Build tools
sudo apt install -y build-essential libpq-dev git
```

---

## 📁 3-QADAM: PROYEKTNI YUKLASH

```bash
# Proyekt papkasini yaratish
sudo mkdir -p /var/www/skillswap
sudo chown $USER:$USER /var/www/skillswap
cd /var/www/skillswap

# Proyektni yuklash (Git yoki SCP)
# Git orqali:
git clone https://github.com/yourusername/skillswap.git .

# Yoki lokal mashinadan:
# scp -r /local/path/to/skillswap root@your-server-ip:/var/www/
```

---

## 🔧 4-QADAM: DEPLOYMENT SCRIPTNI ISHGA TUSHIRISH

```bash
cd /var/www/skillswap
chmod +x deploy.sh
./deploy.sh
```

Script sizdan quyidagilarni so'raydi:
- SECRET_KEY (Django uchun)
- ALLOWED_HOSTS (domain yoki IP)
- DEBUG (True/False)
- API URL
- Domain nomi

---

## ✅ 5-QADAM: TEKSHIRISH

```bash
# PM2 status
pm2 status

# Loglar
pm2 logs

# Nginx test
sudo nginx -t

# Browser'da oching
# http://your-domain.com yoki http://your-server-ip
```

---

## 🔄 YANGILASH

```bash
cd /var/www/skillswap
git pull
./deploy.sh
```

---

## 📝 MUHIM ESKATUVLAR

- **Frontend port**: `3001` (boshqa proyektga xalaqit qilmaydi)
- **Backend port**: `8001` (boshqa proyektga xalaqit qilmaydi)
- **Loglar**: `/var/www/skillswap/logs/`
- **PM2**: `pm2 status`, `pm2 logs`, `pm2 restart all`

---

## 🆘 MUAMMOLAR

### 502 Error:
```bash
pm2 restart all
sudo systemctl restart nginx
```

### Port band:
```bash
sudo lsof -i :8001
sudo lsof -i :3001
sudo kill -9 PID
```

### Loglarni ko'rish:
```bash
pm2 logs
sudo tail -f /var/log/nginx/error.log
```

---

## 🎉 TAYYOR!

Proyekt endi ishlayapti va boshqa proyektlarga xalaqit qilmaydi!

