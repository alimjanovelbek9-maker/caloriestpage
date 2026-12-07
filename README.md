# Caloriest AI

Kerak: Node.js 22.13 yoki yangiroq.

## Kompyuterda ishga tushirish
1. AI ovqat skaneri va reja tuzish uchun `.env` faylida `GEMINI_API_KEY` ni kiriting. Ro'yxatdan o'tishda ism, familiya, email, telefon, davlat va parol so'raladi; parol bazada faqat scrypt xeshi ko'rinishida saqlanadi.
   (Fayl bo'lmasa, `.env.example` dan nusxa olib, `.env` deb nomlang.)
   Admin panel parolini `ADMIN_PASSWORD` sifatida `.env` ga kiriting (kamida 8 belgi). Uni kodga yoki GitHub'ga joylamang; ommaviy saytda kuchli, taxmin qilish qiyin parol ishlating.
2. `npm install`
3. `npm run dev` starts both the React app and API -> http://localhost:5173
4. For production mode: `npm run build`, then `npm start` -> http://localhost:8787

Admin panel `/admin` manzilida. U ro'yxatdan o'tgan foydalanuvchilarning ism-familiyasi, emaili, telefoni, davlati va sanasini ko'rsatadi. Foydalanuvchi parollari ham, ularning xeshlari ham admin panelda ko'rsatilmaydi.

`npm run dev:server` can still be used separately when needed.
After changing `GEMINI_API_KEY` or `GEMINI_MODEL`, restart the API server. Food-scan and calorie targets are estimates; review scan results before saving. The supplied Android package is downloadable at `/caloriest-ai.apk`.
Anketa maqsad vazni va muddatga qarab xavfsiz kaloriya o'zgarishini hisoblaydi. Kunlik umumiy maqsad ovqatlanish sonidan mustaqil; tanlangan 1–5 mahal soni shu maqsadni har bir ovqatga taqsimlaydi.
Ilova ilk bor ruscha va qorong'i mavzuda ochiladi. Boshlash tugmasi 16 til tanlovini ochadi; tanlov qurilmada saqlanadi: o'zbek, rus, ingliz, turk, arab, xitoycha (soddalashtirilgan), qozoq, fransuz, nemis, portugalcha (Portugaliya va Braziliya), ispan, italyan, yapon, hind va koreys tillari. 13–17 yoshdagilar uchun maqsad tanlovi saqlanadi, lekin kaloriya maqsadi ataylab kamaytirilmaydi yoki oshirilmaydi; bolalar va o'smirlar ovqatlanishi bo'yicha shifokor bilan maslahatlashing.

## Internetga joylash (istalgan qurilmadan kirish uchun)
Login, ro'yxatdan o'tish va foydalanuvchi ma'lumotlari uchun Node.js server va doimiy disk kerak (VPS yoki Node.js hosting). Oddiy statik yoki PHP/FTP hostingning o'zi API va ma'lumotlar bazasini ishga tushirmaydi.
- Build: `npm install && npm run build`; Start: `npm start`
- API server o'zgaruvchilari: GEMINI_API_KEY, GEMINI_MODEL, ADMIN_PASSWORD (kamida 8 belgi),
  SITE_URL (https://domeningiz), DB_PATH (doimiy diskda, masalan /data/data.db), CORS_ORIGIN (frontend domeni)
- Frontend va API alohida hostlarda bo'lsa, frontend build o'zgaruvchisi: VITE_API_URL (API domeni)
- Bitta Node.js hostdan foydalanilsa, frontend va API bir domenda ishlaydi. Frontend statik hostda, API boshqa hostda bo'lsa, frontend buildidan oldin `VITE_API_URL` ni API domeniga, API serverda esa `CORS_ORIGIN` ni frontend domeniga sozlang. Masalan: `VITE_API_URL=https://api.example.com` va `CORS_ORIGIN=https://example.com`.
- HTTPS shart (kamera va shagomer uchun).
- Hostingda doimiy disk ulang va `DB_PATH` ni disk ichidagi faylga sozlang; aks holda deployda akkauntlar va tarix yo'qolishi mumkin.
- data.db faylini muntazam zaxiralang.

### Har qanday frontend hosting + Node.js API
Frontendni istalgan statik hostingga joylash mumkin, lekin login va ma'lumotlar bazasi uchun Node.js API alohida ishlashi shart:
1. Node.js hostga repozitoriyani joylang; build `npm install && npm run build`, start `npm start` bo'lsin. Hostda Node.js 22.13+ va doimiy disk bo'lishi kerak.
2. API hostda `DB_PATH`, `SITE_URL`, `ADMIN_PASSWORD`, `GEMINI_API_KEY` va `CORS_ORIGIN` ni sozlang. `CORS_ORIGIN` ga frontend domenini (masalan `https://example.com`) kiriting; bir nechta frontend domeni vergul bilan ajratiladi.
3. API domenini olgach, frontend hostingda `VITE_API_URL` ni API manziliga (masalan `https://api.example.com`) sozlab, qayta build/deploy qiling.
4. Frontend va API bitta Node.js hostda bo'lsa, `VITE_API_URL` bo'sh qoladi; alohida API host bo'lsa, uni build vaqtida belgilang.

## SEO
Google Search Console'ga domenni qo'shing va `/sitemap.xml` ni yuboring. 1-o'rin kafolatlanmaydi.

## Hozircha yo'q
Google orqali kirish, Premium to'lov,
32 tildan faqat uz/ru/en, alohida Privacy/Terms sahifalari.
