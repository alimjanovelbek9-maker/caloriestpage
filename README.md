# Caloriest AI

Kerak: Node.js 22.13 yoki yangiroq.

## Kompyuterda ishga tushirish
1. AI ovqat skaneri va reja tuzish uchun `.env` faylida `GEMINI_API_KEY` ni kiriting. Ro'yxatdan o'tishda ism, familiya, shahar, telefon va parol so'raladi; parol tasdiqlash uchun qayta kiritiladi va bazada faqat scrypt xeshi saqlanadi.
   (Fayl bo'lmasa, `.env.example` dan nusxa olib, `.env` deb nomlang.)
   Admin panel parolini `ADMIN_PASSWORD` sifatida `.env` ga kiriting (kamida 8 belgi). Uni kodga yoki GitHub'ga joylamang; ommaviy saytda kuchli, taxmin qilish qiyin parol ishlating.
2. `npm install`
3. `npm run dev` starts both the React app and API -> http://localhost:5173
4. For production mode: `npm run build`, then `npm start` -> http://localhost:8787

Admin panel `/admin` manzilida. U ro'yxatdan o'tgan foydalanuvchilarning ism-familiyasi, telefoni, shahri va sanasini ko'rsatadi. Foydalanuvchi parollari ham, ularning xeshlari ham admin panelda ko'rsatilmaydi.

`npm run dev:server` can still be used separately when needed.
After changing `GEMINI_API_KEY` or `GEMINI_MODEL`, restart the API server. Food-scan and calorie targets are estimates; review scan results before saving. The supplied Android package is downloadable at `/caloriest-ai.apk`.
Anketa maqsad vazni va muddatga qarab xavfsiz kaloriya o'zgarishini hisoblaydi. Kunlik umumiy maqsad ovqatlanish sonidan mustaqil; tanlangan 1–5 mahal soni shu maqsadni har bir ovqatga taqsimlaydi.
Ilova ilk bor ruscha va qorong'i mavzuda ochiladi. Boshlash tugmasi 16 til tanlovini ochadi; tanlov qurilmada saqlanadi: o'zbek, rus, ingliz, turk, arab, xitoycha (soddalashtirilgan), qozoq, fransuz, nemis, portugalcha (Portugaliya va Braziliya), ispan, italyan, yapon, hind va koreys tillari. 13–17 yoshdagilar uchun maqsad tanlovi saqlanadi, lekin kaloriya maqsadi ataylab kamaytirilmaydi yoki oshirilmaydi; bolalar va o'smirlar ovqatlanishi bo'yicha shifokor bilan maslahatlashing.

## Internetga joylash (istalgan qurilmadan kirish uchun)
Node server va doimiy disk kerak (VPS, yoki Render/Railway + disk/volume).
Oddiy statik yoki PHP/FTP hosting va Lovable bu serverni ishga tushirmaydi.
- Build: `npm install && npm run build`; Start: `npm start`
- O'zgaruvchilar: GEMINI_API_KEY, GEMINI_MODEL, ADMIN_PASSWORD (kamida 8 belgi),
  SITE_URL (https://domeningiz), DB_PATH (doimiy diskda, masalan /data/data.db)
- HTTPS shart (kamera va shagomer uchun).
- Render'da doimiy disk ulang va `DB_PATH` ni disk ichidagi faylga sozlang; aks holda deployda akkauntlar va tarix yo'qolishi mumkin.
- data.db faylini muntazam zaxiralang.

### Vercel frontend + Render backend
Vercel statik frontendni beradi, Render esa API va doimiy SQLite diskini ishlatadi. Loyihada `vercel.json` va `render.yaml` tayyor:
1. GitHub repodan Render'da **New > Blueprint** tanlang va `render.yaml` ni qo'llang. Render so'raganda `GEMINI_API_KEY`, `SITE_URL` (`https://` bilan Vercel domeningiz) va `ADMIN_PASSWORD` ni kiriting. SQLite uchun `/var/data` diskini blueprint yaratadi.
2. Render servisining URL manzilini oling, masalan `https://caloriest-ai-api.onrender.com`.
3. Vercel Project **Settings > Environment Variables** ichida `API_ORIGIN` ni Render URL'iga teng qilib qo'ying (masalan, `https://caloriest-ai-api.onrender.com`) va Vercel'da qayta deploy qiling.
4. Vercel build sozlamalarida `npm run build` va `dist` ishlatiladi; `vercel.json` `/api/*` so'rovlarini Render'ga yo'naltiradi. Domen Vercel'da qoladi, login va AI esa Render API orqali ishlaydi.

## SEO
Google Search Console'ga domenni qo'shing va `/sitemap.xml` ni yuboring. 1-o'rin kafolatlanmaydi.

## Hozircha yo'q
Google orqali kirish, Premium to'lov,
32 tildan faqat uz/ru/en, alohida Privacy/Terms sahifalari.
