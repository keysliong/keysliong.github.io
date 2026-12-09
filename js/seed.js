// Стартовые проекты. Их можно менять и скрывать прямо на сайте (кнопка «Изменить»):
// правка сохраняется в базе и перекрывает то, что написано здесь.
const shots = (id, n) => Array.from({ length: n }, (_, i) => `img/${id}/${i + 1}.webp`);

export const SEED = [
  {
    id: 'axolaunch',
    title: 'Axolaunch',
    tagline: 'Лаунчер Minecraft с модами без головной боли',
    category: 'app',
    status: 'release',
    version: '1.4.0',
    accent: '#ff7eb6',
    icon: 'img/axolaunch/icon.webp',
    shots: shots('axolaunch', 7),
    platforms: ['Windows'],
    tags: ['Minecraft', 'Electron', 'Modrinth', 'CurseForge'],
    order: 1,
    links: [
      { label: 'Скачать для Windows', url: 'https://github.com/keysliong/axolaunch/releases/latest', primary: true },
      { label: 'Сайт', url: 'https://keysliong.github.io/axolaunch/' },
      { label: 'GitHub', url: 'https://github.com/keysliong/axolaunch' },
    ],
    description: `Лаунчер, в котором моды ставятся в пару кликов, а если игра вылетела — он сам найдёт виновника.

## Что умеет
- **Modrinth и CurseForge в одном каталоге**: моды, сборки, ресурспаки, шейдеры и датапаки. Обязательные зависимости ставятся сами.
- **Доктор сборки**: читает лог и crash-report, находит сломанный мод и предлагает починить — доставить, обновить или отключить.
- **Все версии и загрузчики**: релизы, снапшоты, beta и alpha; Vanilla, Fabric, Quilt, Forge, NeoForge.
- **Java ставится сама** — нужная версия Temurin под каждую версию игры.
- **Друзья**: видно, кто во что играет, и можно зайти в мир друга в один клик — без Hamachi и Radmin.
- **Поделиться сборкой** коротким кодом или ссылкой.
- **Импорт** из Modrinth App, CurseForge, Prism, MultiMC, TLauncher и официального лаунчера.
- **Скины с 3D-превью**, галерея скриншотов, статус в Discord, автообновление.
- **Темы**: Незер, Океан, Энд и другие.`,
  },
  {
    id: 'crumb',
    title: 'Crumb',
    tagline: 'Браузер на Chromium в стиле Material You',
    category: 'app',
    status: 'beta',
    version: '0.6.5',
    accent: '#d0bcff',
    icon: 'img/crumb/icon.webp',
    shots: shots('crumb', 5),
    platforms: ['Windows'],
    tags: ['Браузер', 'C++', 'Qt QML', 'CEF'],
    order: 2,
    links: [
      { label: 'Скачать для Windows', url: 'https://github.com/keysliong/crumb-browser/releases/latest/download/Crumb-Setup.exe', primary: true },
      { label: 'Сайт', url: 'https://keysliong.github.io/crumb-browser/' },
      { label: 'GitHub', url: 'https://github.com/keysliong/crumb-browser' },
    ],
    description: `Цвета из обоев, каждая кнопка — печенька, а страницы можно отмотать назад во времени.

## Что умеет
- **Rewind** — машина времени для страниц: как сайт выглядел вчера, что изменилось, слежка за фрагментом с уведомлением.
- **Material You**: палитра строится из обоев Windows или любого цвета — меняется всё сразу, даже тёмная тема сайтов.
- **Свои пароли**: зашифрованы Windows, показать можно только после Windows Hello.
- **Вкладки** сверху или сбоку, группы с цветами, всё возвращается после перезапуска.
- **Расширения из Chrome Web Store** с закреплением на панели.
- **Синхронизация** настроек и расширений через ваш GitHub, зашифрованная вашим паролем.
- **Печеньки**: кнопки крутятся и пружинят, форму, анимации и звук можно настроить.`,
  },
  {
    id: 'cookie-player',
    title: 'Cookie Player',
    tagline: 'Музыкальный плеер в стиле Material 3 Expressive',
    category: 'app',
    status: 'beta',
    accent: '#cbb6ff',
    icon: 'img/cookie-player/icon.webp',
    shots: ['img/cookie-player/banner.webp'],
    platforms: ['Windows', 'Android'],
    tags: ['Музыка', 'Electron', 'Capacitor', 'Firebase'],
    order: 3,
    links: [
      { label: 'GitHub', url: 'https://github.com/keysliong/cookie-player', primary: true },
    ],
    description: `Кнопки-«печеньки», плавные анимации, цвета подстраиваются под обложку трека, а полоса прогресса извивается змейкой.

## Что умеет
- **YouTube Music и SoundCloud**: поиск, воспроизведение, скачивание.
- **Импорт по ссылке** из Яндекс Музыки, Spotify и YouTube-плейлистов.
- **Синхронный текст песни**, очередь, повтор и перемешивание.
- **Моя волна** — бесконечная подборка по вкусу и настроению, плюс новинки любимых исполнителей.
- **Визуализатор** в 7 стилях по настоящему звуку.
- **Аккаунты и синхронизация** между Windows и Android через Firebase.
- **Discord Rich Presence**, таймер сна, офлайн-режим.
- **Огромная кастомизация**: 9 стилей палитры, 10 форм кнопок, AMOLED, крутящаяся пластинка вместо обложки.`,
  },
  {
    id: 'notepad-you',
    title: 'Notepad You',
    tagline: 'Красивый блокнот с Markdown и кнопками-печеньками',
    category: 'app',
    status: 'release',
    accent: '#b69df8',
    icon: 'img/notepad-you/icon.webp',
    shots: shots('notepad-you', 6),
    platforms: ['Windows', 'macOS', 'Android'],
    tags: ['Rust', 'egui', 'Kotlin', 'Markdown'],
    order: 4,
    links: [
      { label: 'Скачать для Windows', url: 'https://keysliong.github.io/notepad-you/download/NotepadYou-Setup.exe', primary: true },
      { label: 'macOS', url: 'https://keysliong.github.io/notepad-you/download/NotepadYou.dmg' },
      { label: 'Android', url: 'https://keysliong.github.io/notepad-you/download/NotepadYou.apk' },
      { label: 'Сайт', url: 'https://keysliong.github.io/notepad-you/' },
      { label: 'GitHub', url: 'https://github.com/keysliong/notepad-you-app' },
    ],
    description: `Пишите Markdown слева — справа сразу готовый текст с цветными смайликами и галочками задач.

## Что умеет
- **Markdown как надо**: заголовки, списки, задачи, таблицы, цитаты и код с подсветкой прямо в редакторе.
- **Три режима**: «Редактор», «Обе», «Просмотр».
- **7 цветовых тем** — Лаванда, Коралл, Океан, Мята, Роза, Янтарь и Графит, светлые и тёмные.
- **Кнопки-печеньки** из Material 3 Expressive: увеличиваются, проворачиваются и меняют цвет.
- **Цветные эмодзи** и в редакторе, и в предпросмотре.
- **Обучение при первом запуске** с подсветкой нужных кнопок.
- Нативно на **Windows, macOS и Android**.`,
  },
  {
    id: 'atoll',
    title: 'Atoll',
    tagline: 'Dynamic Island для Windows в стиле Material You',
    category: 'utility',
    status: 'beta',
    version: '1.0.0',
    accent: '#7fd8be',
    icon: '',
    glyph: 'island',
    shots: ['img/atoll/banner.webp'],
    platforms: ['Windows'],
    tags: ['Rust', 'Виджеты'],
    order: 5,
    links: [],
    description: `«Остров» сверху экрана, как на iPhone: музыка, громкость, батарея, календарь и быстрые заметки — всегда под рукой.

## Что умеет
- **Музыка**: что сейчас играет, управление и анимация эквалайзера.
- **Громкость** колесом мыши прямо над островом.
- **Батарея и зарядка**, всплывающие уведомления.
- **Календарь и приветствие** по времени суток, прогресс дня.
- **Быстрые заметки и задачи** — в том же Markdown, что и в Notepad You.
- **Таймер** с уведомлением «Время вышло!».
- **Темы**: акцент Windows, Лаванда, Коралл, Бирюза, Графит и другие; автосворачивание, запуск вместе с Windows.`,
  },
  {
    id: 'discord-slim',
    title: 'Discord Slim',
    tagline: 'Снижает потребление RAM официальным Discord',
    category: 'utility',
    status: 'alpha',
    accent: '#8ea1ff',
    icon: '',
    glyph: 'feather',
    shots: ['img/discord-slim/banner.webp'],
    platforms: ['Windows'],
    tags: ['Rust', 'Оптимизация'],
    order: 6,
    links: [],
    description: `Маленькая утилита на Rust, которая заставляет Discord есть меньше памяти.

## Как работает
- Работает **снаружи**: сам клиент Discord не модифицируется, никаких модов и патчей.
- Периодически освобождает лишнюю память процессов Discord.
- Весит меньше 300 КБ и почти не нагружает систему.`,
  },
  {
    id: 'gazyava',
    title: 'Газява и Кириешки',
    tagline: 'Газировка, кириешки и поддержка Create',
    category: 'minecraft',
    status: 'release',
    version: '1.1.0',
    accent: '#ff8a50',
    icon: 'img/gazyava/icon.webp',
    iconFit: 'contain',
    shots: shots('gazyava', 2),
    platforms: ['Forge', 'NeoForge', 'Fabric'],
    tags: ['Мод', '1.20.1', '1.21.1', 'Create'],
    order: 7,
    links: [],
    description: `Кола, пепси, фанта, спрайт и кириешки разных вкусов — с эффектами и настоящими жидкостями.

## Газировка
- Кола, пепси, фанта и спрайт — **настоящие жидкости** со своим цветом.
- Банки, бутылки и вёдра: каждая газировка даёт свои эффекты (скорость, прыгучесть, огнестойкость, подводное дыхание…).
- Ведро газировки сильнее и дольше, но с тошнотой — «перепил газявы».

## Create
- Заливка в **жидкостные баки**, розлив **носиком (Spout)**, слив через **Item Drain**.
- Create не обязателен: без него мод просто работает без этих рецептов.

## Кириешки
- 8 вкусов — от сёмги с сыром до холодца с хреном, у каждого свои эффекты.
- Всё лежит в отдельной вкладке креатива.

**Версии**: 1.20.1 и 1.21.1 на Forge, NeoForge и Fabric.`,
  },
  {
    id: 'random-replicas',
    title: 'Random Replicas',
    tagline: 'Персонаж комментирует происходящее в игре',
    category: 'minecraft',
    status: 'beta',
    version: '1.0.0',
    accent: '#ffd166',
    icon: '',
    glyph: 'chat',
    shots: ['img/random-replicas/banner.webp'],
    platforms: ['Fabric'],
    tags: ['Мод', 'Kotlin', '1.20.1', '1.21.1'],
    order: 8,
    links: [],
    description: `Клиентский мод, как в сюжетных сборках: реплика появляется в тёмной рамке с головой скина и цветным ником, а текст печатается по буквам.

## Возможности
- **42 встроенные реплики** на русском, английском и польском: сон, урон, динамит, алмазы, Незер, Энд, дождь, пещеры…
- **29 триггеров**: предмет в руке, ломание блока, удар по мобу, вход в биом, сообщение в чате и другие.
- **Свои реплики** прямо в настройках (Mod Menu → Random Replicas).
- Гибкие параметры: теги, части id, \`@ores\` — любая руда.
- Шанс и перезарядка у каждой реплики, цветовые коды через \`&\`, ник цвета \`rainbow\`.`,
  },
  {
    id: 'newyear-hud',
    title: 'NewYearHUD',
    tagline: 'Новогодний ресурспак для интерфейса Minecraft',
    category: 'minecraft',
    status: 'release',
    accent: '#ff5c5c',
    icon: '',
    glyph: 'tree',
    shots: ['img/newyear-hud/banner.webp', 'img/newyear-hud/1.webp'],
    platforms: ['Java Edition'],
    tags: ['Ресурспак', '1.20.1', '1.21.1'],
    order: 9,
    links: [],
    description: `Новогодний HUD — подарки, печеньки, свитер и леденец прямо в интерфейсе.

## Что внутри
- Перерисованные **сердечки, голод, броня и хотбар** в новогоднем стиле.
- Праздничные **окна инвентаря, верстака, печек, сундуков** и других контейнеров.
- Уютный рукописный **шрифт Pangolin** с кириллицей.
- Версии для **1.20.1** и **1.21.1**.`,
  },
];

export const CATEGORIES = {
  app: 'Приложения',
  utility: 'Утилиты',
  minecraft: 'Minecraft',
  game: 'Игры',
  other: 'Другое',
};

export const STATUSES = {
  release: { label: 'Релиз', hint: 'Готово к использованию' },
  beta: { label: 'Бета', hint: 'Почти готово, возможны баги' },
  alpha: { label: 'Альфа', hint: 'Ранняя версия' },
  demo: { label: 'Демо', hint: 'Пробная версия' },
  wip: { label: 'В работе', hint: 'Ещё делается' },
};
