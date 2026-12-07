import extraTranslations from './translations.js'

let rows = `
welcome|Добро пожаловать в Caloriest AI|Caloriest AI ga xush kelibsiz|Welcome to Caloriest AI
tagline|Сканируйте еду камерой и получайте калории и витамины за секунды.|Ovqatni kamerada skanerlang va kaloriya hamda vitaminlarni soniyalarda oling.|Scan your meals with the camera and get calories and vitamins in seconds.
start|Начать|Boshlash|Get started
register|Регистрация|Ro'yxatdan o'tish|Register
login|Вход в аккаунт|Akkauntga kirish|Log in
password|Пароль, минимум 8 символов|Parol, kamida 8 belgi|Password, at least 8 characters
passwordMin|Пароль (не менее 8 символов)|Parol (kamida 8 belgi)|Password (at least 8 characters)
estimate|Оценки ИИ могут быть неточными, проверяйте перед записью.|AI hisoblari noto'g'ri bo'lishi mumkin, saqlashdan oldin tekshiring.|AI nutrition estimates may be inaccurate. Check them before saving.
about|Расскажите о себе|O'zingiz haqingizda|About you
body|Параметры тела|Tana o'lchovlari|Body measurements
goal|Ваша цель|Maqsadingiz|Your goal
mealsday|Приёмов пищи в день|Kunlik ovqatlanish soni|Meals per day
age|Возраст|Yosh|Age
sex|Пол|Jins|Gender
f|Женский|Ayol|Female
m|Мужской|Erkak|Male
o|Другой|Boshqa|Other
height|Рост (см)|Bo'y (sm)|Height (cm)
weight|Вес (кг)|Vazn (kg)|Body weight (kg)
lose|Похудеть|Ozish|Lose weight
keep|Поддерживать|Saqlash|Maintain
gain|Набрать массу|Massa yig'ish|Gain mass
weeks|Срок (недель)|Muddat (hafta)|Duration (weeks)
next|Продолжить|Davom etish|Continue
back|Назад|Orqaga|Back
today|Сегодня|Bugun|Today
left|ккал осталось|kkal qoldi|kcal left
over|ккал сверх нормы|kkal ortiqcha|kcal over
eaten|Съедено|Yeyildi|Eaten
target|Цель|Maqsad|Target
burned|Сожжено|Yoqildi|Calories burned
protein|Белки|Oqsil|Protein
carbs|Углеводы|Uglevod|Carbs
fat|Жиры|Yog'|Dietary fat
water|Вода|Suv|Water
glass|Добавить стакан воды|Bir stakan suv qo'shish|Add a glass of water
vitamins|Витамины за сегодня|Bugungi vitaminlar|Today's vitamins
breakfast|Завтрак|Nonushta|Breakfast
lunch|Обед|Tushlik|Lunch
dinner|Ужин|Kechki ovqat|Dinner
snack|Перекус|Yengil tamaddi|Snack
empty|Пока нет записей|Hozircha yozuv yo'q|No entries yet
home|Главная|Bosh sahifa|Home
plan|План|Reja|Plan
history|История|Tarix|History
analysis|Анализ|Tahlil|Analysis
steps|Шаги|Qadamlar|Steps
scan|Сфотографируйте блюдо|Ovqatni suratga oling|Photograph your meal
camera|Камера|Kamera|Camera
gallery|Из галереи|Galereyadan|From gallery
analyzing|Анализируем...|Tahlil qilinmoqda...|Analyzing...
portion|Порция (г), можно исправить|Porsiya (g), tuzatish mumkin|Portion (g), editable
pros|Польза|Foydasi|Benefits
cons|Ограничения|Cheklovlar|Cautions
add|Добавить|Qo'shish|Add
again|Заново|Qaytadan|Retry
ideal|Нормальный вес|Me'yoriy vazn|Healthy weight
under|Ниже нормы|Kam vazn|Underweight
normal|Нормальный вес|Me'yorda|Normal
high|Избыточный вес|Ortiqcha vazn|Overweight
obese|Ожирение|Semizlik|Obesity
minor|До 18 лет ИМТ оценивают по возрастным таблицам, диету без врача не соблюдайте.|18 yoshgacha BMI yosh jadvallari bilan baholanadi, shifokorsiz parhez qilmang.|Under 18, BMI is judged by age charts; do not diet without a doctor.
save|Сохранить профиль|Profilni saqlash|Save profile
startcount|Начать отсчёт|Sanashni boshlash|Start counting
stop|Стоп|To'xtatish|Stop
stepsnote|Держите телефон при себе и не закрывайте страницу.|Telefonni o'zingiz bilan olib yuring va sahifani yopmang.|Keep the phone with you and this page open.
manual|Добавить вручную|Qo'lda qo'shish|Add manually
nosensor|Датчик движения недоступен.|Harakat datchigi mavjud emas.|Motion sensor unavailable.
generate|Создать план с ИИ|AI bilan reja tuzish|Generate AI plan
logout|Выйти|Chiqish|Log out
exists|Этот email или телефон уже зарегистрирован.|Bu email yoki telefon raqami ro'yxatdan o'tgan.|This email or phone number is already registered.
wrong|Неверный email/телефон или пароль.|Email/telefon yoki parol xato.|Wrong email/phone or password.
invalid|Проверьте поля и совпадение паролей.|Maydonlarni va parollar mosligini tekshiring.|Check the fields and make sure the passwords match.
no_key|Добавьте GEMINI_API_KEY в .env и перезапустите сервер.|.env fayliga GEMINI_API_KEY qo'shing va serverni qayta ishga tushiring.|Set GEMINI_API_KEY in .env and restart the API server.
ai_error|ИИ вернул некорректный результат. Повторите попытку; если ошибка сохраняется, проверьте настройки Gemini.|AI noto'g'ri javob qaytardi. Qayta urinib ko'ring; xato davom etsa, Gemini sozlamalarini tekshiring.|AI returned an invalid result. Retry; if it persists, check the Gemini configuration.
ai_limit|Лимит Gemini исчерпан.|Gemini limiti tugadi.|Gemini quota reached.
not_food|На фото не найдена еда.|Rasmda ovqat topilmadi.|No food found in the photo.
bad_image|Выберите фото в формате JPG, PNG или WebP.|JPG, PNG yoki WebP formatidagi rasmni tanlang.|Choose an image in JPG, PNG, or WebP format.
image_read_error|Не удалось прочитать фото. Попробуйте другое изображение.|Rasmni o'qib bo'lmadi. Boshqa rasmni tanlang.|Could not read the photo. Try a different image.
too_large|Фото слишком большое. Выберите другое изображение.|Rasm juda katta. Boshqa rasmni tanlang.|The image is too large. Choose a smaller one.
too_many|Слишком много попыток, подождите.|Urinishlar ko'p, biroz kuting.|Too many attempts, please wait.
api_unavailable|Сервер API недоступен. Проверьте размещение backend и настройки VITE_API_URL.|API server mavjud emas. Backend hostingi va VITE_API_URL sozlamasini tekshiring.|API server is unavailable. Check the backend deployment and VITE_API_URL setting.
server|Что-то пошло не так.|Nimadir xato ketdi.|Something went wrong.`
rows += `
loading|Загрузка...|Yuklanmoqda...|Loading...`
rows += `
greeting|Привет|Salom|Hello
day|День|Kun|Day
dailyGoal|ДНЕВНАЯ ЦЕЛЬ|KUNLIK MAQSAD|DAILY GOAL
calories|Калории|Kaloriya|Calories
nutrition|Питательные вещества|Ozuqa moddalari|Nutrition
glasses|стаканов|stakan|glasses
meals|Приёмы пищи сегодня|Bugungi ovqatlanish|Today's meals
historyHint|Ваши прошлые дни|Oldingi kunlaringiz|Your past days
analysisHint|Показатели тела и BMI|Tana ko'rsatkichlari va BMI|Body stats and BMI
stepsHint|Активность за сегодня|Bugungi faollik|Today's activity
bodyAnalysis|Анализ тела|Tana tahlili|Body analysis
measurements|Параметры тела|Tana o'lchovlari|Body measurements
editMeasurements|Измените данные для расчёта|Hisoblash uchun ma'lumotlarni o'zgartiring|Adjust your details to calculate
bodyIndex|ИНДЕКС МАССЫ ТЕЛА|TANA MASSASI INDEKSI|BODY MASS INDEX
ageBased|Нужна оценка по возрасту|Yosh bo'yicha baholash kerak|Use age-based assessment
personalAdvice|Рекомендации|Tavsiyalar|Personal guidance
basedOnProfile|По данным вашего профиля|Profil ma'lumotlaringiz asosida|Based on your profile
bmiNormalTip|Ваш показатель в обычном диапазоне. Продолжайте поддерживать сбалансированное питание и активность.|Ko'rsatkichingiz odatiy oraliqda. Muvozanatli ovqatlanish va faollikni davom ettiring.|Your result is in the typical range. Keep up balanced nutrition and activity.
bmiTip|Это ориентировочная оценка, а не диагноз. Для персонального совета обратитесь к специалисту.|Bu taxminiy ko'rsatkich, tashxis emas. Shaxsiy maslahat uchun mutaxassisga murojaat qiling.|This is a screening estimate, not a diagnosis. Consult a professional for personal advice.
dailySteps|Счётчик шагов|Qadamlar hisoblagichi|Step counter
moveGoal|Ваша дневная активность|Kunlik faolligingiz|Your daily movement goal
stepsCounted|шагов сегодня|bugungi qadam|steps today
distance|Расстояние|Masofa|Distance
automaticCount|Автоматический подсчёт|Avtomatik hisoblash|Automatic step counting
manualEntry|Добавить вручную|Qo'lda qo'shish|Manual entry
addSteps|Укажите количество шагов за сегодня|Bugungi qadamlaringiz sonini kiriting|Enter today's step count
weeklyPlan|План на неделю|Haftalik reja|Your weekly plan
planSubtitle|Персональный план питания и активности|Shaxsiy ovqatlanish va faollik rejasi|A personalized meal and activity plan
yourDailyGoal|ВАША ЦЕЛЬ НА ДЕНЬ|KUNLIK MAQSADINGIZ|YOUR DAILY GOAL
regenerate|Создать новый план|Yangi reja yaratish|Generate a new plan
aiPlan|СОЗДАНО С ИИ|AI BILAN YARATILDI|AI GENERATED
menuWeek|Меню и тренировки на 7 дней|7 kunlik menyu va mashqlar|7-day meal and workout menu
workout|Тренировка|Mashq|Workout
noPlanYet|План ещё не создан|Reja hali yaratilmagan|No plan generated yet
scanPrompt|Наведите камеру или выберите фото блюда|Kamerani qarating yoki taom rasmini tanlang|Take a photo or choose a meal image`
rows += `
api_unavailable|Сервер приложения не запущен. Запустите npm run dev.|Ilova serveri ishga tushmagan. npm run dev buyrug'ini ishga tushiring.|App server is offline. Start it with npm run dev.
ai_auth_error|Ключ Gemini недействителен или API не включён для этого проекта.|Gemini kaliti yaroqsiz yoki loyiha uchun API yoqilmagan.|Gemini key is invalid or the API is not enabled for this project.
ai_model_error|Модель Gemini не найдена. Проверьте GEMINI_MODEL в .env.|Gemini modeli topilmadi. .env ichidagi GEMINI_MODEL ni tekshiring.|Gemini model not found. Check GEMINI_MODEL in .env.
ai_request_error|Gemini отклонил запрос. Проверьте формат изображения и настройки модели.|Gemini so'rovni qabul qilmadi. Rasm formatini va model sozlamasini tekshiring.|Gemini rejected the request. Check the image format and model settings.
ai_blocked|ИИ не смог безопасно обработать это изображение. Попробуйте другое фото.|AI bu rasmni xavfsiz tahlil qila olmadi. Boshqa suratni sinab ko'ring.|AI could not safely process this image. Try another photo.
ai_timeout|Gemini не ответил вовремя. Повторите попытку через минуту.|Gemini vaqtida javob bermadi. Bir daqiqadan so'ng qayta urinib ko'ring.|Gemini timed out. Please retry in a minute.
ai_unavailable|Не удалось подключиться к Gemini. Проверьте сеть сервера.|Gemini bilan bog'lanib bo'lmadi. Server internetini tekshiring.|Could not connect to Gemini. Check the server's network connection.
aiNutrition|ИИ-питание|AI ovqatlanish|AI Nutrition
vitaminsShort|ВИТАМИНЫ|VITAMIN|VITAMINS
or|ИЛИ|YOKI|OR
loginPhone|Войти|Kirish|Log in
termsNote|Продолжая, вы соглашаетесь с условиями использования.|Davom etish orqali foydalanish shartlariga rozilik bildirasiz.|By continuing, you agree to the terms of use.
registerHint|Создайте аккаунт, указав имя, фамилию, email, телефон и страну.|Ism, familiya, email, telefon va davlatni kiriting.|Create an account with your name, surname, email, phone, and country.
loginHint|Войдите по email или телефону и паролю.|Email yoki telefon va parol bilan kiring.|Log in with your email or phone and password.
alreadyAccount|Уже есть аккаунт?|Akkauntingiz bormi?|Already have an account?
noAccount|Ещё нет аккаунта?|Hali akkauntingiz yo'qmi?|Don't have an account yet?
firstName|Имя|Ism|First name
lastName|Фамилия|Familiya|Last name
cityLabel|Город|Shahar|City
selectCity|Выберите город|Shaharni tanlang|Choose a city
otherCity|Другой город|Boshqa shahar|Other city
phoneLabel|Номер телефона|Telefon raqami|Phone number
phoneLoginLabel|Email или телефон|Email yoki telefon|Email or phone
emailOrPhone|Email или телефон|Email yoki telefon|Email or phone
emailLabel|Электронная почта|Email|Email
countryLabel|Страна|Davlat|Country
confirmPassword|Повторите пароль|Parolni qayta kiriting|Confirm password
registrationDataNote|Ваши имя, email, телефон и страна сохраняются для аккаунта. Пароль хранится только в защищённом виде.|Ism, email, telefon va davlatingiz akkaunt uchun saqlanadi. Parol himoyalangan xesh ko'rinishida saqlanadi.|Your name, email, phone, and country are saved to your account. Your password is stored as a secure hash.
passwordLabel|Пароль|Parol|Password
legacyEmailHint|Старые аккаунты можно открыть, указав прежний email.|Eski akkauntga avvalgi emailingiz bilan kiring.|Existing accounts can still sign in using their previous email.
adminTitle|Панель администратора|Admin paneli|Admin panel
adminHint|Войдите с паролем, настроенным на сервере.|Serverda sozlangan admin paroli bilan kiring.|Sign in with the password configured on the server.
adminPassword|Пароль администратора|Admin paroli|Admin password
adminLogin|Войти в панель|Panelga kirish|Open dashboard
adminLogout|Выйти|Chiqish|Sign out
adminOverview|ОБЗОР|UMUMIY KO'RINISH|OVERVIEW
registeredUsers|Всего аккаунтов|Jami akkauntlar|Total accounts
phoneAccounts|Аккаунты с телефоном|Telefonli akkauntlar|Phone accounts
userDirectory|Пользователи|Foydalanuvchilar|Users
userDirectoryHint|Пароли и их хеши здесь не отображаются.|Parollar va ularning xeshlari bu yerda ko'rsatilmaydi.|Passwords and password hashes are never shown here.
searchUsers|Поиск по имени, email или телефону|Ism, email yoki telefon bo'yicha qidirish|Search by name, email, or phone
registeredAt|Дата регистрации|Ro'yxatdan o'tgan sana|Registered
unknown|Не указано|Ko'rsatilmagan|Not available
noUsers|Пользователей пока нет.|Hozircha foydalanuvchilar yo'q.|No users yet.
noSearchResults|Ничего не найдено.|Hech narsa topilmadi.|No matches found.
refresh|Обновить|Yangilash|Refresh
admin_not_configured|Задайте ADMIN_PASSWORD длиной не менее 8 символов в .env и перезапустите сервер.|.env faylida kamida 8 belgili ADMIN_PASSWORD belgilang va serverni qayta ishga tushiring.|Set an ADMIN_PASSWORD of at least 8 characters in .env and restart the server.
step|ШАГ|BOSQICH|STEP
personalSetup|ПЕРСОНАЛЬНАЯ НАСТРОЙКА|SHAXSIY SOZLASH|PERSONAL SETUP
onboardingHint0|Это поможет рассчитать ваши ориентиры питания.|Bu sizning ovqatlanish me'yorlaringizni hisoblashga yordam beradi.|This helps estimate your nutrition targets.
onboardingHint1|Укажите актуальные параметры тела.|Hozirgi tana ko'rsatkichlaringizni kiriting.|Enter your current body measurements.
onboardingHint2|Выберите цель, целевой вес и привычный уровень активности.|Maqsad vazni va odatiy faollik darajangizni tanlang.|Choose your goal weight and typical activity level.
onboardingHint3|Выберите удобное количество приёмов пищи.|O'zingizga qulay kunlik ovqatlanish sonini tanlang.|Choose how many meals fit your routine.
activity|Уровень активности|Faollik darajasi|Activity level
sedentary|Низкий|Kam|Low
light|Лёгкий|Yengil|Light
moderate|Средний|O'rtacha|Moderate
active|Высокий|Yuqori|High
loseHint|Умеренный дефицит калорий|Mo'tadil kaloriya kamaytirish|Moderate calorie deficit
keepHint|Поддержание текущего веса|Hozirgi vaznni saqlash|Maintain current weight
gainHint|Постепенный набор веса|Vaznni asta-sekin oshirish|Gradual weight gain
personalTarget|РАСЧЁТНАЯ ЦЕЛЬ|HISOBLANGAN MAQSAD|ESTIMATED TARGET
perMealEstimate|В среднем на один приём|Bir ovqatlanishga o'rtacha|Average per meal
targetWeight|Целевой вес (кг)|Maqsad vazni (kg)|Goal weight (kg)
mealBudget|КАЛОРИЙНОСТЬ ПРИЁМОВ ПИЩИ|OVQATLANISHLAR BO'YICHA KKAL|CALORIES BY MEAL
meal|Приём|Ovqat|Meal
goalTimeline|Цель и срок учтены с безопасным ограничением дефицита или профицита.|Maqsad va muddat xavfsiz kaloriya kamayishi yoki oshishi bilan hisoblandi.|Goal and timeline are factored in, with a safety cap on calorie deficit or surplus.
estimateSafety|Значение является ориентиром, а не медицинским назначением.|Bu ko'rsatkich taxminiy, tibbiy ko'rsatma emas.|This is an estimate, not medical advice.`
rows += `
language|Язык|Til|Language
languageTitle|Выберите язык|Tilni tanlang|Choose your language
languageHint|Выбранный язык будет использоваться во всём приложении.|Tanlangan til butun ilovada ishlatiladi.|Your choice will be used throughout the app.
languageContinue|Продолжить|Davom etish|Continue
cancel|Отмена|Bekor qilish|Cancel
scanTrackAchieve|Сканируйте · Следите · Достигайте|Skanerlang · Kuzating · Erishing|Scan · Track · Achieve
minorGoalNotice|До 18 лет цель не меняет калорийность: не снижайте и не повышайте питание без консультации врача.|18 yoshgacha maqsad kaloriya miqdorini o'zgartirmaydi: shifokor maslahatisiz ovqatni kamaytirmang yoki oshirmang.|Under 18, the goal does not change calories. Do not restrict or increase food intake without a clinician's guidance.
minorGoalOptionHint|Эта цель не меняет расчёт питания до консультации врача.|Shifokor bilan maslahatlashmaguncha, bu maqsad ovqatlanish hisobini o'zgartirmaydi.|This goal will not change nutrition targets without a clinician's guidance.
theme|Тема оформления|Mavzu|Theme
delete|Удалить|O'chirish|Delete`
export const dict = { ...extraTranslations, ru: {}, uz: {}, en: {} }
for (const line of rows.trim().split('\n')) { const [k, ru, uz, en] = line.split('|'); dict.ru[k] = ru; dict.uz[k] = uz; dict.en[k] = en }
export const locales = [
  { code: 'ru', name: 'Русский' },
  { code: 'uz', name: "O'zbekcha" },
  { code: 'en', name: 'English' },
  { code: 'tr', name: 'Türkçe' },
  { code: 'ar', name: 'العربية' },
  { code: 'zh', name: '简体中文' },
  { code: 'kk', name: 'Қазақша' },
  { code: 'fr', name: 'Français' },
  { code: 'de', name: 'Deutsch' },
  { code: 'pt', name: 'Português (Portugal)' },
  { code: 'pt-BR', name: 'Português (Brasil)' },
  { code: 'es', name: 'Español' },
  { code: 'it', name: 'Italiano' },
  { code: 'ja', name: '日本語' },
  { code: 'hi', name: 'हिन्दी' },
  { code: 'ko', name: '한국어' }
]
