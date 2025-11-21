# 🌐 Swapskil.com Domain Setup Guide

## 📋 DNS Sozlamalari

Domain registrar'ingizda quyidagi DNS sozlamalarini qo'shing:

### A Records:
```
swapskil.com        A    176.96.241.174
www.swapskil.com    A    176.96.241.174
```

### CNAME (ixtiyoriy):
```
www.swapskil.com    CNAME    swapskil.com
```

## 🔒 SSL Sertifikat Olish

### 1. Domain DNS ni tekshirish:
```bash
dig swapskil.com @8.8.8.8
dig www.swapskil.com @8.8.8.8
```

### 2. SSL sertifikat olish (avtomatik):
```bash
sudo certbot --nginx -d swapskil.com -d www.swapskil.com
```

### 3. SSL sertifikatni yangilash (avtomatik):
```bash
sudo certbot renew --dry-run
```

## 🚀 Deployment

### Deploy scriptni ishga tushirish:
```bash
./deploy-now.sh
```

Script avtomatik ravishda:
- ✅ Nginx konfiguratsiyasini yaratadi
- ✅ SSL sertifikat olishga harakat qiladi
- ✅ Domain bilan ishlaydi

## 📝 Manual SSL Sertifikat Olish

Agar avtomatik ishlamasa:

```bash
# 1. Nginx ni to'xtatish
sudo systemctl stop nginx

# 2. Certbot bilan sertifikat olish
sudo certbot certonly --standalone -d swapskil.com -d www.swapskil.com

# 3. Nginx ni qayta ishga tushirish
sudo systemctl start nginx
```

## 🔍 Tekshirish

### Domain ishlayotganini tekshirish:
```bash
curl -I https://swapskil.com
curl -I https://www.swapskil.com
```

### SSL sertifikatni tekshirish:
```bash
openssl s_client -connect swapskil.com:443 -servername swapskil.com
```

## ⚙️ Nginx Konfiguratsiya

Nginx konfiguratsiya fayli: `/etc/nginx/sites-available/swapskil`

### HTTP → HTTPS Redirect:
- Port 80 da barcha so'rovlar HTTPS ga yo'naltiriladi

### HTTPS Server:
- Port 443 da SSL bilan ishlaydi
- Let's Encrypt sertifikat ishlatiladi

### Fallback (IP access):
- Port 8080 da IP orqali kirish mumkin

## 🔄 SSL Sertifikatni Yangilash

Let's Encrypt sertifikatlari 90 kunda bir yangilanadi. Avtomatik yangilash:

```bash
# Cron job qo'shish (har oy yangilash)
sudo crontab -e

# Quyidagini qo'shing:
0 0 1 * * certbot renew --quiet && systemctl reload nginx
```

## 📊 Status Tekshirish

### Nginx status:
```bash
sudo systemctl status nginx
```

### SSL sertifikat status:
```bash
sudo certbot certificates
```

### Domain DNS status:
```bash
dig swapskil.com +short
dig www.swapskil.com +short
```

## 🐛 Muammolarni Hal Qilish

### Domain ishlamayapti:
1. DNS sozlamalarini tekshiring (24-48 soat kutish kerak)
2. Firewall'da 80 va 443 portlar ochilganini tekshiring
3. Nginx loglarini ko'ring: `sudo tail -f /var/log/nginx/error.log`

### SSL sertifikat olinmayapti:
1. Domain DNS ni tekshiring
2. Port 80 ochilganini tekshiring
3. `.well-known/acme-challenge/` papkasi mavjudligini tekshiring

### Mixed Content xatosi:
- Frontend'da barcha API URL'lar HTTPS bo'lishi kerak
- `NEXT_PUBLIC_API_URL=https://swapskil.com/api` sozlang

## 📞 Yordam

Muammo bo'lsa:
1. Nginx loglarini ko'ring: `/var/log/nginx/error.log`
2. Certbot loglarini ko'ring: `/var/log/letsencrypt/`
3. Systemd service loglarini ko'ring: `sudo journalctl -u swapskil-backend -f`

