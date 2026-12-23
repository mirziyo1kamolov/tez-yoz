import {
  AchievementDef,
  ContentType,
  Difficulty,
  Language,
  LessonDef,
} from '../types/typing';

export const LANGUAGE_META: Record<
  Language,
  { name: string; short: string; native: string }
> = {
  [Language.UZ]: { name: "O‘zbekcha", short: 'UZ', native: "O‘zbek (Lotin)" },
  [Language.EN]: { name: 'Inglizcha', short: 'EN', native: 'English (US)' },
  [Language.RU]: { name: 'Ruscha', short: 'RU', native: 'Русский (ЙЦУКЕН)' },
};

export const DIFFICULTY_META: Record<
  Difficulty,
  { label: string; description: string; targetWpm: number }
> = {
  [Difficulty.BEGINNER]: {
    label: "Boshlang‘ich",
    description: 'Sodda so‘zlar va asosiy qator mashqlari',
    targetWpm: 30,
  },
  [Difficulty.INTERMEDIATE]: {
    label: "O‘rta",
    description: 'Tabiiy gaplar, tinish belgilari va tez ritm',
    targetWpm: 55,
  },
  [Difficulty.ADVANCED]: {
    label: 'Yuqori',
    description: 'Murakkab atamalar, raqamlar va uzun matnlar',
    targetWpm: 80,
  },
};

export const CONTENT_TYPE_META: Record<ContentType, string> = {
  [ContentType.WORDS]: "So‘zlar",
  [ContentType.SENTENCES]: 'Gaplar',
  [ContentType.PASSAGE]: 'Uzun matn',
};

export const WORDS_BANK: Record<Language, Record<Difficulty, string[]>> = {
  [Language.UZ]: {
    [Difficulty.BEGINNER]: [
      'kitob', 'qalam', 'maktab', 'salom', 'dost', 'olma', 'suv', 'non',
      'kun', 'tun', 'uy', 'yol', 'ish', 'vaqt', 'yaxshi', 'katta',
      'kichik', 'tez', 'sekin', 'yangi', 'eski', 'tosh', 'suv', 'shamol',
      'bahor', 'yoz', 'kuz', 'qish', 'osmon', 'quyosh', 'yulduz', 'daryo',
      'tog', 'gul', 'daraxt', 'bino', 'shahar', 'qishloq', 'ovqat', 'choy',
      'daftar', 'stul', 'stol', 'eshik', 'deraza', 'rang', 'ovoz', 'nur',
    ],
    [Difficulty.INTERMEDIATE]: [
      "o‘zbekiston", "o‘qituvchi", "o‘quvchi", "g‘alaba", "g‘oya", "shaharsozlik",
      "ma’lumot", "ta’lim", "taraqqiyot", "bilimdon", "dasturlash", "klaviatura",
      "texnologiya", "imkoniyat", "kelajak", "harakat", "natija", "mashq",
      "tajriba", "ko‘nikma", "do‘stlik", "sabr", "diqqat", "aniqlik",
      "tezlik", "ishonch", "muvaffaqiyat", "kitobxon", "ijodkor", "muhandis",
      "talaba", "hamkorlik", "mas’uliyat", "rejalashtirish", "boshqaruv", "vazifa",
      "tahlil", "manba", "tarmoq", "xavfsizlik", "ilova", "ekran",
      "qurilma", "matn", "ishonchli", "foydali", "samarali", "tartib",
    ],
    [Difficulty.ADVANCED]: [
      "raqamlashtirish", "avtomatlashtirish", "raqobatbardosh", "barqarorlik", "innovatsion",
      "algoritmlash", "sinxronizatsiya", "konfiguratsiya", "optimallashtirish", "infratuzilma",
      "ma’lumotlar-bazasi", "kiberxavfsizlik", "mikroservis", "arxitektura", "integratsiya",
      "analitika", "prognozlash", "vizualizatsiya", "tashabbuskorlik", "strategiya",
      "samaradorlik", "ko‘rsatkich", "standartlashtirish", "transformatsiya", "muvofiqlik",
      "qobiliyat", "maslahatchi", "loyihalash", "tadqiqot", "eksperiment",
      "o‘zgaruvchanlik", "murakkablik", "taqsimot", "parallel", "ishlash-tezligi",
    ],
  },
  [Language.EN]: {
    [Difficulty.BEGINNER]: [
      'time', 'work', 'play', 'hand', 'book', 'home', 'line', 'word',
      'fast', 'slow', 'good', 'best', 'read', 'type', 'keys', 'move',
      'step', 'goal', 'mind', 'blue', 'star', 'rain', 'tree', 'wind',
      'path', 'door', 'lamp', 'desk', 'note', 'plan', 'calm', 'sure',
      'easy', 'hard', 'open', 'turn', 'keep', 'make', 'find', 'look',
      'grow', 'help', 'life', 'day', 'sun', 'sky', 'map', 'art',
    ],
    [Difficulty.INTERMEDIATE]: [
      'keyboard', 'practice', 'accuracy', 'progress', 'workflow', 'language',
      'learning', 'challenge', 'consistent', 'improvement', 'focus', 'rhythm',
      'velocity', 'milestone', 'strategy', 'software', 'platform', 'interface',
      'feedback', 'response', 'pattern', 'memory', 'posture', 'comfort',
      'precision', 'momentum', 'discipline', 'routine', 'creative', 'digital',
      'modern', 'clarity', 'insight', 'balance', 'control', 'profile',
      'session', 'record', 'results', 'metrics', 'compare', 'history',
    ],
    [Difficulty.ADVANCED]: [
      'synchronization', 'architecture', 'ergonomic', 'optimization', 'responsiveness',
      'extraordinary', 'configuration', 'neuroplasticity', 'benchmarking', 'infrastructure',
      'accessibility', 'methodology', 'implementation', 'visualization', 'troubleshooting',
      'computational', 'productivity', 'reliability', 'transformation', 'compatibility',
      'acceleration', 'consistency', 'concentration', 'dexterity', 'performance',
      'analytics', 'algorithmic', 'phenomenon', 'environment', 'efficiency',
    ],
  },
  [Language.RU]: {
    [Difficulty.BEGINNER]: [
      'дом', 'мир', 'сон', 'лес', 'день', 'ночь', 'рука', 'слово',
      'книга', 'стол', 'стул', 'окно', 'дорога', 'вода', 'хлеб', 'чай',
      'небо', 'луна', 'река', 'гора', 'город', 'парк', 'сад', 'цвет',
      'свет', 'звук', 'дело', 'шаг', 'путь', 'друг', 'время', 'утро',
      'вечер', 'весна', 'лето', 'осень', 'зима', 'тепло', 'тихо', 'быстро',
    ],
    [Difficulty.INTERMEDIATE]: [
      'клавиатура', 'скорость', 'точность', 'практика', 'результат', 'прогресс',
      'внимание', 'успех', 'развитие', 'программа', 'алгоритм', 'стратегия',
      'платформа', 'интерфейс', 'задача', 'рекорд', 'история', 'статистика',
      'тренировка', 'привычка', 'обучение', 'навык', 'уверенность', 'терпение',
      'ритм', 'комфорт', 'баланс', 'фокус', 'анализ', 'память',
      'текст', 'ошибка', 'символ', 'уровень', 'профиль', 'система',
    ],
    [Difficulty.ADVANCED]: [
      'оптимизация', 'архитектура', 'производительность', 'синхронизация', 'инфраструктура',
      'эффективность', 'автоматизация', 'визуализация', 'конфигурация', 'концентрация',
      'интеграция', 'последовательность', 'ответственность', 'безопасность', 'исследование',
      'методология', 'вычислительный', 'преобразование', 'инновационный', 'соревнование',
      'устойчивость', 'непрерывность', 'технологический', 'интеллектуальный', 'совершенство',
    ],
  },
};

export const SENTENCES_BANK: Record<Language, Record<Difficulty, string[]>> = {
  [Language.UZ]: {
    [Difficulty.BEGINNER]: [
      "Bugun havo juda yaxshi va quyoshli.",
      "Men har kuni o‘n besh daqiqa tez yozishni mashq qilaman.",
      "Kitob o‘qish insonning dunyoqarashini kengaytiradi.",
      "Sabr va mehnat har doim yaxshi natija beradi.",
      "Barmoqlar klaviaturada to‘g‘ri turishi kerak.",
      "Do‘stlar bilan birga o‘qish juda maroqli.",
      "Yangi ko‘nikma o‘rganish uchun harakat zarur.",
      "Tez yozish ishni ancha osonlashtiradi.",
    ],
    [Difficulty.INTERMEDIATE]: [
      "Haqiqiy mahorat bir kunda paydo bo‘lmaydi, u muntazam mashq va e’tibor natijasida shakllanadi.",
      "Klaviaturaga qaramasdan yozishni o‘rganganingizda, fikrlaringiz matnga tabiiy oqib tushadi.",
      "Har safar xato qilganingizda shoshilmang, avvalo aniqlikni tiklang, shunda tezlik o‘zi ortadi.",
      "O‘zbek tilida to‘g‘ri va chiroyli yozish har bir zamonaviy mutaxassis uchun muhim fazilatdir.",
      "Kichik kunlik g‘alabalar katta shaxsiy rekordlarga olib boruvchi eng ishonchli yo‘ldir.",
      "Tana holati va yelkalarning bo‘sh turishi uzoq muddatli mashqda charchoqni kamaytiradi.",
      "Dasturchilar, yozuvchilar va talabalar uchun tez yozish vaqtni sezilarli tejaydi.",
    ],
    [Difficulty.ADVANCED]: [
      "Zamonaviy raqamli iqtisodiyotda axborotni tez qayta ishlash va aniq ifodalash — raqobatbardosh ustunlikning asosiy omillaridan biridir.",
      "Algoritmik fikrlash va klaviaturada avtomatik yozish ko‘nikmasi birlashganda, ijodiy samaradorlik 2-3 barobar oshishi kuzatiladi.",
      "Muntazam tahlil: qaysi harflarda ko‘p xato qilinayotganini aniqlab, maqsadli mashqlar tuzish orqali aniqlikni 98% ga yetkazish mumkin.",
      "2026-yilda texnologiyalar tezkor rivojlanar ekan, insonning diqqatini jamlash va uzluksiz o‘rganish qobiliyati yanada qadrlanmoqda.",
      "Murakkab ma’lumotlar bazasi, mikroservis arxitekturasi va kiberxavfsizlik sohalarida har bir belgining aniqligi hal qiluvchi rol o‘ynaydi.",
    ],
  },
  [Language.EN]: {
    [Difficulty.BEGINNER]: [
      "The morning sun fills the quiet room with soft light.",
      "Practice a few minutes every day to build strong habits.",
      "Keep your hands relaxed above the home row keys.",
      "Good posture makes typing feel light and effortless.",
      "Accuracy always comes before raw typing speed.",
      "Every small step brings you closer to your goal.",
      "Take a deep breath and type at a steady rhythm.",
    ],
    [Difficulty.INTERMEDIATE]: [
      "Consistent daily practice turns awkward finger movements into smooth, automatic muscle memory.",
      "When you stop looking down at the keyboard, your eyes stay on your ideas instead of the keys.",
      "Slow down whenever errors begin to climb, restore clean rhythm, and speed will follow naturally.",
      "Great typists rarely rush through hard words; they glide steadily from letter to letter.",
      "Tracking your weakest keys helps transform frustration into measurable weekly progress.",
      "A calm mind and gentle keystrokes produce far better results than tense, hurried typing.",
    ],
    [Difficulty.ADVANCED]: [
      "Modern software engineering rewards clarity of thought, and fluent touch-typing removes friction between intention and execution.",
      "By analyzing error distributions across 10,000 keystrokes, targeted drills eliminate stubborn bottlenecks with remarkable precision.",
      "Ergonomic rhythm is not merely about reaching 100 words per minute; it sustains effortless accuracy over hours of deep work.",
      "Asynchronous collaboration relies heavily on concise, well-crafted writing delivered quickly without sacrificing nuance or tone.",
    ],
  },
  [Language.RU]: {
    [Difficulty.BEGINNER]: [
      "Утреннее солнце мягко освещает тихую комнату.",
      "Регулярная практика каждый день помогает писать быстрее.",
      "Держите пальцы спокойно над основными клавишами.",
      "Сначала важнее точность, а скорость придет со временем.",
      "Маленькие шаги каждый день дают большой результат.",
      "Ровный ритм делает набор текста легким и приятным.",
    ],
    [Difficulty.INTERMEDIATE]: [
      "Слепая печать позволяет полностью сосредоточиться на мыслях, не отвлекаясь на поиск нужной клавиши.",
      "Когда число ошибок растет, лучше немного замедлиться и вернуть спокойный, уверенный ритм.",
      "Каждая тренировка укрепляет мышечную память и постепенно превращает навык в естественную привычку.",
      "Внимание к сложным буквам помогает быстро преодолеть застой и поставить новый личный рекорд.",
      "Удобная посадка и расслабленные плечи защищают от усталости во время длинной работы за компьютером.",
    ],
    [Difficulty.ADVANCED]: [
      "Высокая скорость набора текста становится настоящим преимуществом лишь в сочетании с безупречной точностью и культурой письма.",
      "Системный анализ частых опечаток позволяет составлять персональные упражнения, которые ускоряют прогресс в несколько раз.",
      "В эпоху цифровых коммуникаций умение быстро и грамотно формулировать мысли экономит часы продуктивного времени каждую неделю.",
    ],
  },
};

export const PASSAGES_BANK: Record<Language, Record<Difficulty, string[]>> = {
  [Language.UZ]: {
    [Difficulty.BEGINNER]: [
      "Erta tongda uyg‘onish inson kunini unumli qiladi. Men derazani ochaman va toza havodan nafas olaman. Stol ustida mening sevimli kitobim va daftarcham turadi. Bugun ham yangi so‘zlarni o‘rganaman va klaviaturada chiroyli yozishni mashq qilaman. Har bir mashq meni tezroq va aniqroq yozishga o‘rgatadi. Eng muhimi, shoshilmasdan, diqqat bilan davom etishdir.",
      "Do‘stlik hayotdagi eng qimmatli boylikdir. Yaxshi do‘st og‘ir kunda yoningda bo‘ladi va quvonchingni baham ko‘radi. Biz maktabdan keyin kutubxonaga borib, birga dars tayyorlaymiz. Savollar beramiz, fikr almashamiz va yangi g‘oyalar o‘ylab topamiz. Birgalikda o‘rganish ham oson, ham qiziqarli bo‘ladi.",
    ],
    [Difficulty.INTERMEDIATE]: [
      "Klaviaturaga qaramasdan o‘n barmoq bilan yozish — zamonaviy dunyoda vaqtni tejaydigan eng foydali ko‘nikmalardan biridir. Dastlab sekin tuyulishi mumkin, ammo bir necha hafta muntazam mashq qilgandan so‘ng barmoqlar kerakli tugmani o‘zi topa boshlaydi. Bu jarayonda eng katta sir — tezlik ortidan quvmasdan, dastlab aniqlikka e’tibor berishdir. Chunki har bir xatoni tuzatishga ketadigan vaqt ritmni buzadi va natijani pasaytiradi. Kundalik atigi o‘n besh daqiqa mashq sizni bir oy ichida butunlay yangi darajaga olib chiqadi.",
      "Ilm va texnologiya har kuni yangi imkoniyatlar eshigini ochmoqda. Bugun uyda o‘tirib ham dunyodagi eng ilg‘or kurslarni o‘qish, yangi til o‘rganish va murakkab loyihalarda ishtirok etish mumkin. Biroq katta muvaffaqiyatga erishish uchun faqat resursning o‘zi yetarli emas; intizom, qiziqish va har kungi kichik qadamlar eng muhim rol o‘ynaydi. O‘z ustida ishlagan inson kelajakda doimo ishonchli va talabgir bo‘lib qoladi.",
    ],
    [Difficulty.ADVANCED]: [
      "Zamonaviy dasturiy ta’minot yaratish jarayonida muhandisning fikrlash tezligi bilan klaviaturadagi yozish tezligi o‘rtasidagi tafovut qanchalik kichik bo‘lsa, ijodiy oqim shunchalik uzluksiz davom etadi. E’tibor bering: har safar barmoq noto‘g‘ri tugmani bosganida, miya mantiqiy masaladan chalg‘ib, mexanik tuzatishga o‘tadi. Shu bois, professional darajada yozish — shunchaki daqiqasiga 80 yoki 100 ta so‘z terish emas, balki 98% dan yuqori aniqlikni saqlagan holda uzoq vaqt barqaror ritmda ishlash san’atidir. O‘z xatolaringiz statistikasini kuzating, kuchsiz harflarni alohida mashq qiling va har hafta shaxsiy chegarangizni kengaytiring.",
      "Samarali o‘rganish metodikasi uchta asosiy ustunga tayanadi: aniq maqsad, darhol olinadigan teskari aloqa va muntazam takrorlash. TypingMaster platformasi aynan shu tamoyillar asosida ishlaydi. Har bir mashq davomida siz jonli WPM va aniqlik grafigini ko‘rasiz, tugmalar bosilishini vizual kuzatasiz va yakunda zaif harflar bo‘yicha moslashtirilgan tavsiya olasiz. 15 daqiqalik diqqatli mashg‘ulot ikki soatlik e’tiborsiz takrorlashdan ancha yuqori natija beradi.",
    ],
  },
  [Language.EN]: {
    [Difficulty.BEGINNER]: [
      "Learning to type well is a lot like learning to play a musical instrument. At first, you think about every single finger and every single key. With calm practice, your hands begin to remember the map of the keyboard by themselves. Soon you stop worrying about where each letter lives, and writing becomes smooth, quiet, and fast. Take your time, enjoy the rhythm, and celebrate every small gain along the way.",
    ],
    [Difficulty.INTERMEDIATE]: [
      "Touch typing frees your attention so you can think clearly about what you want to say rather than where your fingers need to go. The fastest typists do not slam the keyboard or sprint wildly through easy words; they maintain a fluid, rhythmic tempo that avoids awkward pauses and frequent backspaces. Focusing on ninety-seven percent accuracy trains clean muscle memory from the start, ensuring that your speed grows sustainably week after week.",
    ],
    [Difficulty.ADVANCED]: [
      "Precision under velocity distinguishes effortless mastery from frantic repetition. When typists analyze keystroke latency and error heatmaps, surprising patterns emerge: a handful of awkward bigrams or shifted symbols often account for half of all slowdowns. Addressing those specific combinations with deliberate, low-tension drills unlocks sudden plateaus and transforms everyday computer work into a calm, responsive craft.",
    ],
  },
  [Language.RU]: {
    [Difficulty.BEGINNER]: [
      "Обучение слепой печати похоже на игру на музыкальном инструменте. Сначала приходится думать о каждом пальце и каждой букве. Но при спокойной ежедневной практике руки начинают запоминать расположение клавиш сами. Очень скоро текст начинает появляться на экране легко и без лишнего напряжения. Главное — не спешить, держать ровный ритм и следить за точностью каждого символа.",
    ],
    [Difficulty.INTERMEDIATE]: [
      "Десятипальцевый метод печати освобождает внимание, позволяя думать о смысле текста, а не о поиске нужной буквы. Лучшие результаты показывают не те, кто хаотично бьет по клавишам, а те, кто держит ровный и чистый темп без лишних исправлений. Когда точность превышает девяносто семь процентов, мышечная память формируется правильно, и скорость начинает расти естественно каждую неделю.",
    ],
    [Difficulty.ADVANCED]: [
      "Подлинное мастерство набора текста проявляется не в коротком рывке на случайных словах, а в способности долго сохранять спокойный ритм и безупречную точность на сложных, насыщенных текстах. Анализ статистики ошибок показывает, что всего несколько неудобных сочетаний клавиш способны заметно тормозить весь поток. Целенаправленная работа над этими слабыми местами позволяет уверенно преодолевать плато и выходить на новый профессиональный уровень.",
    ],
  },
};

export const LESSONS: LessonDef[] = [
  // UZ Lessons
  {
    id: 'uz-home-1',
    language: Language.UZ,
    order: 1,
    title: 'Asosiy qator: A, S, D, F',
    subtitle: 'Chap qo‘l barmoqlarini boshlang‘ich joyiga o‘rgatamiz',
    keys: ['a', 's', 'd', 'f', ' '],
    targetWpm: 20,
    targetAccuracy: 94,
    text: 'asdf fdsa asdf fdsa dad fad sad sas ada fas sas fad dad asd fds asf daf',
  },
  {
    id: 'uz-home-2',
    language: Language.UZ,
    order: 2,
    title: 'Asosiy qator: J, K, L, ;',
    subtitle: 'O‘ng qo‘l barmoqlarini aniqlik bilan boshqaramiz',
    keys: ['j', 'k', 'l', ';', ' '],
    targetWpm: 20,
    targetAccuracy: 94,
    text: 'jkl; ;lkj jkl; ;lkj jkl lkj kjl jlk jkl; lkj; jkkl jllk jkl; ;lkj',
  },
  {
    id: 'uz-home-3',
    language: Language.UZ,
    order: 3,
    title: 'Butun asosiy qator: ASDF JKL;',
    subtitle: 'Ikki qo‘l uyg‘unligini va G, H harflarini mustahkamlang',
    keys: ['a', 's', 'd', 'f', 'g', 'h', 'j', 'k', 'l'],
    targetWpm: 28,
    targetAccuracy: 95,
    text: 'fala sada dala gafa hala jala kala dalk hala gasa fada jada hala gala sal',
  },
  {
    id: 'uz-top-1',
    language: Language.UZ,
    order: 4,
    title: 'Yuqori qator: Q, W, E, R, T, Y, U, I, O, P',
    subtitle: 'O‘zbek tilidagi ko‘p uchraydigan unli va undoshlar',
    keys: ['q', 'w', 'e', 'r', 't', 'y', 'u', 'i', 'o', 'p'],
    targetWpm: 32,
    targetAccuracy: 94,
    text: 'qish qor teri yoz yor tur yoq roy quyosh oy yurti turkiya oqil yorug',
  },
  {
    id: 'uz-special-1',
    language: Language.UZ,
    order: 5,
    title: "O‘zbek harflari: O‘, G‘, SH, CH, NG",
    subtitle: "Apostrof va qo‘shma harflarni ravon yozish",
    keys: ['o', 'g', "'", 's', 'h', 'c', 'n'],
    targetWpm: 30,
    targetAccuracy: 93,
    text: "o‘zbek o‘qish g‘alaba g‘oya o‘rtoq shahar chiroyli tong rang so‘z ko‘z to‘g‘ri",
  },
  {
    id: 'uz-bottom-1',
    language: Language.UZ,
    order: 6,
    title: 'Pastki qator va raqamlar',
    subtitle: 'Z, X, C, V, B, N, M hamda 0-9 tugmalarini egallang',
    keys: ['z', 'x', 'c', 'v', 'b', 'n', 'm', '1', '2', '3'],
    targetWpm: 34,
    targetAccuracy: 94,
    text: 'baxt vaqt zamon manba xabar mavzu 2026 yil 15 daqiqa 98% aniqlik 30 kun',
  },
  // EN Lessons
  {
    id: 'en-home-1',
    language: Language.EN,
    order: 1,
    title: 'Asosiy qator: Home Row (EN)',
    subtitle: 'ASDF va JKL; tugmalari bilan ritm yarating',
    keys: ['a', 's', 'd', 'f', 'j', 'k', 'l', 'g', 'h'],
    targetWpm: 28,
    targetAccuracy: 95,
    text: 'ask dad had fall glad half dash lash flag hall flask glass glad half dash',
  },
  {
    id: 'en-top-1',
    language: Language.EN,
    order: 2,
    title: 'Yuqori qator: QWERTY UIOP',
    subtitle: 'Tez yozish uchun eng muhim yuqori qator mashqi',
    keys: ['q', 'w', 'e', 'r', 't', 'y', 'u', 'i', 'o', 'p'],
    targetWpm: 35,
    targetAccuracy: 94,
    text: 'type write power quiet water tower poetry route your true wire pure',
  },
  {
    id: 'en-symbols-1',
    language: Language.EN,
    order: 3,
    title: 'Katta harflar va tinish belgilari',
    subtitle: 'Shift tugmasi hamda vergul, nuqta va savol belgisini mashq qiling',
    keys: ['.', ',', '!', '?'],
    targetWpm: 38,
    targetAccuracy: 95,
    text: 'Hello, world! Ready to type? Keep calm, stay sharp, and finish strong.',
  },
  // RU Lessons
  {
    id: 'ru-home-1',
    language: Language.RU,
    order: 1,
    title: 'Asosiy qator: ФЫВА ОЛДЖ',
    subtitle: 'Rus klaviaturasining tayanch tugmalari',
    keys: ['ф', 'ы', 'в', 'а', 'о', 'л', 'д', 'ж'],
    targetWpm: 24,
    targetAccuracy: 94,
    text: 'фыва олдж ало два лад вал ода жал лод фла влаж лада вода овал жало',
  },
  {
    id: 'ru-full-1',
    language: Language.RU,
    order: 2,
    title: 'O‘rta va yuqori qator: ЙЦУКЕН',
    subtitle: 'So‘zlarni erkin va xatosiz terish',
    keys: ['й', 'ц', 'у', 'к', 'е', 'н', 'г', 'ш', 'щ', 'з'],
    targetWpm: 30,
    targetAccuracy: 94,
    text: 'книга слово рука утро весна город наука урок скорость точность успех',
  },
  {
    id: 'ru-mixed-1',
    language: Language.RU,
    order: 3,
    title: 'Butun rus alifbosi mashqi',
    subtitle: 'Barcha barmoqlar uchun to‘liq qatorlararo o‘tish',
    keys: ['я', 'ч', 'с', 'м', 'и', 'т', 'ь', 'б', 'ю'],
    targetWpm: 35,
    targetAccuracy: 94,
    text: 'Быстрая и точная печать экономит время, развивает внимание и приносит радость.',
  },
];

export const ACHIEVEMENTS: AchievementDef[] = [
  {
    id: 'first_session',
    title: 'Birinchi qadam',
    description: 'Ilk yozish mashqini muvaffaqiyatli yakunlang',
    xpReward: 50,
    category: 'consistency',
  },
  {
    id: 'speed_40',
    title: 'Ravon tezlik',
    description: 'Biror mashqda kamida 40 WPM tezlikka erishing',
    xpReward: 100,
    category: 'speed',
  },
  {
    id: 'speed_60',
    title: 'Tezkor yozuvchi',
    description: 'Kamida 60 WPM tezlik ko‘rsating',
    xpReward: 180,
    category: 'speed',
  },
  {
    id: 'speed_80',
    title: 'Chaqmoq barmoqlar',
    description: 'Kamida 80 WPM tezlikka yeting',
    xpReward: 300,
    category: 'speed',
  },
  {
    id: 'speed_100',
    title: 'Afsonaviy tezlik',
    description: '100 WPM chegarasini zabt eting',
    xpReward: 500,
    category: 'speed',
  },
  {
    id: 'acc_98',
    title: 'Zargarlik aniqligi',
    description: 'Mashqni 98% yoki undan yuqori aniqlik bilan tugating',
    xpReward: 120,
    category: 'accuracy',
  },
  {
    id: 'acc_100',
    title: 'Mukammal natija',
    description: 'Birorta ham xato qilmasdan 100% aniqlik ko‘rsating',
    xpReward: 250,
    category: 'accuracy',
  },
  {
    id: 'sessions_5',
    title: 'Doimiy odat',
    description: 'Jami 5 ta mashqni yakunlang',
    xpReward: 100,
    category: 'consistency',
  },
  {
    id: 'sessions_20',
    title: 'Klaviatura fidoyisi',
    description: 'Jami 20 ta mashqni yakunlang',
    xpReward: 280,
    category: 'consistency',
  },
  {
    id: 'streak_3',
    title: '3 kunlik zanjir',
    description: 'Ketma-ket 3 kun mashq qiling',
    xpReward: 150,
    category: 'consistency',
  },
  {
    id: 'streak_7',
    title: 'Haftalik intizom',
    description: 'Ketma-ket 7 kun mashq qiling',
    xpReward: 350,
    category: 'consistency',
  },
  {
    id: 'polyglot',
    title: 'Uch til ustasi',
    description: 'O‘zbek, Ingliz va Rus tillarining barchasida mashq bajaring',
    xpReward: 220,
    category: 'mastery',
  },
];

export const WEEKLY_CHALLENGE_BENCHMARKS = [
  { id: 'c1', name: 'Jasur Karimov', city: 'Toshkent', bestWpm: 94, accuracy: 98.4, weeklyXp: 1620 },
  { id: 'c2', name: 'Madina Rahimova', city: 'Samarqand', bestWpm: 86, accuracy: 97.9, weeklyXp: 1380 },
  { id: 'c3', name: 'Azizbek Tursunov', city: 'Farg‘ona', bestWpm: 78, accuracy: 96.5, weeklyXp: 1050 },
  { id: 'c4', name: 'Dilnoza Abdullayeva', city: 'Buxoro', bestWpm: 69, accuracy: 97.2, weeklyXp: 820 },
  { id: 'c5', name: 'Bobur Alimov', city: 'Namangan', bestWpm: 62, accuracy: 95.8, weeklyXp: 540 },
  { id: 'c6', name: 'Nilufar Yusupova', city: 'Andijon', bestWpm: 54, accuracy: 95.1, weeklyXp: 360 },
  { id: 'c7', name: 'Sardor Mahmudov', city: 'Xorazm', bestWpm: 45, accuracy: 94.0, weeklyXp: 210 },
];

export const LEVEL_TITLES = [
  { minLevel: 1, title: 'Boshlovchi' },
  { minLevel: 3, title: 'Izlanuvchi' },
  { minLevel: 5, title: 'Tezkor shogird' },
  { minLevel: 8, title: 'Klaviatura ustasi' },
  { minLevel: 12, title: 'Pro yozuvchi' },
  { minLevel: 16, title: 'Grandmaster' },
  { minLevel: 20, title: 'Afsona' },
];
