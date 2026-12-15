// Стартовые проекты. Их можно менять и скрывать прямо на сайте (кнопка «Изменить»):
// правка сохраняется в базе и перекрывает то, что написано здесь.
const shots = (id, n) => Array.from({ length: n }, (_, i) => `img/${id}/${i + 1}.webp`);

export const SEED = [
  {
    id: 'inkly',
    title: 'Inkly',
    tagline: 'Рисовалка для Android в стиле Material You: слои, кисти, анимация и экспорт в PSD',
    category: 'app',
    status: 'beta',
    version: '0.1',
    accent: '#bbd6ff',
    icon: 'img/inkly/icon.webp',
    shots: shots('inkly', 4),
    platforms: ['Android'],
    tags: ['Kotlin', 'Jetpack Compose', 'Рисование'],
    order: 0,
    downloads: [
      { os: 'android', label: 'APK', url: 'https://github.com/keysliong/keysliong.github.io/releases/download/inkly-0.1/Inkly-0.1.apk', size: 2721807 },
    ],
    links: [{ label: 'Страница проекта', url: 'https://keysliong.github.io/inkly/' }],
    description: `Как ibis Paint, только понятнее и красивее: всё на своих местах, ничего лишнего, а цвета интерфейса подстраиваются под обои телефона.

## Что умеет
- **Кисти**: ручка, карандаш, маркер, аэрограф, акварель, каллиграфия и **свои кисти** с любым кончиком, жёсткостью и разбросом.
- **Слои** с прозрачностью, режимами наложения, маской и объединением.
- **Градиент** линейный и круглый, заливка, фигуры, выделение и **текст** с разными шрифтами.
- **Фильтры**: чёрно-белый, размытие, яркость, оттенок и другие; **деформация** слоя и «пластика».
- **Симметрия, сетка и перспектива** на 1 и 2 точки, **образец рядом** в отдельном окошке.
- **Анимация** по кадрам с калькой и сохранением в **GIF или MP4**.
- **Сохранение в PSD** со всеми слоями: открывается в Photoshop, Krita и Photopea.
- Видео процесса рисования, папки, поиск и сортировка в галерее.

## Как установить
Скачай APK на телефон и открой его. Если Android спросит, разреши установку из этого источника. Нужен Android 10 или новее.`,
  },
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
    downloads: [
      { os: 'windows', label: 'Установщик', url: 'https://github.com/keysliong/axolaunch/releases/download/v1.4.0/Axolaunch-Setup-1.4.0.exe', size: 125136304 },
      { os: 'windows', label: 'Портативная версия', url: 'https://github.com/keysliong/axolaunch/releases/download/v1.4.0/Axolaunch-1.4.0-portable.exe', size: 113249612, alt: true },
    ],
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
    downloads: [
      { os: 'windows', label: 'Установщик', url: 'https://github.com/keysliong/crumb-browser/releases/download/v0.6.5/Crumb-Setup.exe', size: 175815719 },
      { os: 'linux', label: 'AppImage', url: 'https://github.com/keysliong/crumb-browser/releases/download/v0.6.5/Crumb-0.6.5-x86_64.AppImage', size: 361761272 },
    ],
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
    downloads: [
      { os: 'windows', label: 'Установщик', url: 'https://github.com/keysliong/keysliong.github.io/releases/download/cookie-player-1.0.0/CookiePlayer-Setup-1.0.0.exe', size: 128105201 },
      { os: 'windows', label: 'Портативная версия', url: 'https://github.com/keysliong/keysliong.github.io/releases/download/cookie-player-1.0.0/CookiePlayer-portable-1.0.0.exe', size: 117108729, alt: true },
      { os: 'mac', label: 'Apple Silicon (M1–M4)', url: 'https://github.com/keysliong/keysliong.github.io/releases/download/cookie-player-1.0.0/CookiePlayer-1.0.0-mac-arm64.zip', size: 126870622 },
      { os: 'mac', label: 'Intel', url: 'https://github.com/keysliong/keysliong.github.io/releases/download/cookie-player-1.0.0/CookiePlayer-1.0.0-mac-x64.zip', size: 131380557, alt: true },
      { os: 'android', label: 'APK', url: 'https://github.com/keysliong/keysliong.github.io/releases/download/cookie-player-1.0.0/CookiePlayer-1.0.0.apk', size: 10313784 },
    ],
    links: [
      { label: 'Страница проекта', url: 'https://keysliong.github.io/cookie-player/' },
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
    downloads: [
      { os: 'windows', label: 'Установщик', url: 'https://keysliong.github.io/notepad-you/download/NotepadYou-Setup.exe', size: 11212288 },
      { os: 'mac', label: 'DMG', url: 'https://keysliong.github.io/notepad-you/download/NotepadYou.dmg', size: 6634529 },
      { os: 'android', label: 'APK', url: 'https://keysliong.github.io/notepad-you/download/NotepadYou.apk', size: 1330439 },
    ],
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
    downloads: [
      { os: 'windows', label: 'Установщик', url: 'https://github.com/keysliong/keysliong.github.io/releases/download/atoll-1.0.0/Atoll-Setup.exe', size: 10441216 },
      { os: 'windows', label: 'Портативная версия', url: 'https://github.com/keysliong/keysliong.github.io/releases/download/atoll-1.0.0/Atoll-Portable.exe', size: 5726208, alt: true },
    ],
    links: [{ label: 'Страница проекта', url: 'https://keysliong.github.io/atoll/' }],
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
    downloads: [
      { os: 'windows', label: 'Discord Slim', url: 'https://github.com/keysliong/keysliong.github.io/releases/download/discord-slim-1.0.0/discord-slim.exe', size: 298496 },
    ],
    links: [{ label: 'Страница проекта', url: 'https://keysliong.github.io/discord-slim/' }],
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
    downloads: [
      { os: 'minecraft', label: 'Fabric 1.21.1', url: 'https://github.com/keysliong/keysliong.github.io/releases/download/gazyava-1.1.0/gazyava-fabric-1.21.1-1.1.0.jar', size: 43049 },
      { os: 'minecraft', label: 'NeoForge 1.21.1', url: 'https://github.com/keysliong/keysliong.github.io/releases/download/gazyava-1.1.0/gazyava-neoforge-1.21.1-1.1.0.jar', size: 46264, alt: true },
      { os: 'minecraft', label: 'Forge 1.21.1', url: 'https://github.com/keysliong/keysliong.github.io/releases/download/gazyava-1.1.0/gazyava-forge-1.21.1-1.1.0.jar', size: 42595, alt: true },
      { os: 'minecraft', label: 'Fabric 1.20.1', url: 'https://github.com/keysliong/keysliong.github.io/releases/download/gazyava-1.1.0/gazyava-fabric-1.20.1-1.1.0.jar', size: 46360, alt: true },
      { os: 'minecraft', label: 'Forge 1.20.1', url: 'https://github.com/keysliong/keysliong.github.io/releases/download/gazyava-1.1.0/gazyava-forge-1.20.1-1.1.0.jar', size: 47472, alt: true },
    ],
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
    downloads: [
      { os: 'minecraft', label: 'Fabric 1.20.1', url: 'https://github.com/keysliong/keysliong.github.io/releases/download/random-replicas-1.0.0/random-replicas-fabric-1.0.0%2Bmc1.20.1.jar', size: 118457 },
    ],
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
    downloads: [
      { os: 'minecraft', label: 'Для 1.21.1', url: 'https://github.com/keysliong/keysliong.github.io/releases/download/newyear-hud/NewYearHUD_1.21.1.zip', size: 319901 },
      { os: 'minecraft', label: 'Для 1.20.1', url: 'https://github.com/keysliong/keysliong.github.io/releases/download/newyear-hud/NewYearHUD_1.20.1.zip', size: 324450, alt: true },
    ],
    links: [],
    description: `Новогодний HUD — подарки, печеньки, свитер и леденец прямо в интерфейсе.

## Что внутри
- Перерисованные **сердечки, голод, броня и хотбар** в новогоднем стиле.
- Праздничные **окна инвентаря, верстака, печек, сундуков** и других контейнеров.
- Уютный рукописный **шрифт Pangolin** с кириллицей.
- Версии для **1.20.1** и **1.21.1**.`,
  },
  {
    id: 'vn-maker',
    title: 'VN Maker',
    tagline: 'Конструктор визуальных новелл: сценарий, блоки, мини-игры и сборка в EXE или APK',
    category: 'app',
    status: 'beta',
    version: '1.0.0',
    accent: '#ff8fc8',
    icon: '',
    glyph: 'palette',
    shots: shots('vn-maker', 3),
    platforms: ['Windows', 'Android'],
    tags: ['Rust', 'egui', 'Визуальные новеллы'],
    order: 10,
    downloads: [
      { os: 'windows', label: 'VN Maker', url: 'https://github.com/keysliong/keysliong.github.io/releases/download/vn-maker-1.0.0/VNMaker.exe', size: 37878989 },
      { os: 'android', label: 'APK', url: 'https://github.com/keysliong/keysliong.github.io/releases/download/vn-maker-1.0.0/VNMaker.apk', size: 25629131 },
    ],
    links: [],
    description: `Свой Ren'Py, только проще: пишешь историю обычным текстом или собираешь её из цветных блоков, жмёшь «Играть» — и сразу проверяешь, что получилось.

## Что умеет
- **Сценарий текстом или блоками**: реплики, фоны, персонажи с позами, музыка, звуки, выборы, переменные и условия.
- **Ввод имени игрока**, несколько концовок с галереей, дни, надписи по центру, тряска и глитч-эффекты.
- **Мини-игры на JavaScript** прямо внутри новеллы: свои правила, победа и поражение влияют на сюжет.
- **Сохранения**: автосохранение, быстрое сохранение (F5 / F9 и кнопки), 8 слотов с превью.
- **Настройка вида**: шрифт, цвета, окно текста, кнопки и главное меню.
- **Сборка одной кнопкой**: один EXE-файл со всем внутри или APK для Android — можно сразу отправить другу.
- Новый проект уже содержит **пример истории** с картинками и музыкой, а кнопка «Справка» описывает все команды.`,
  },
  {
    id: 'taskmac',
    title: 'TaskMac',
    tagline: 'Dock и строка меню в стиле macOS вместо панели задач Windows',
    category: 'utility',
    status: 'wip',
    version: '0.1.0',
    accent: '#9ecaff',
    icon: '',
    glyph: 'window',
    shots: [],
    platforms: ['Windows'],
    tags: ['Rust', 'Кастомизация'],
    order: 11,
    downloads: [],
    links: [{ label: 'Страница проекта', url: 'https://keysliong.github.io/taskmac/', primary: true }],
    description: `Прячет стандартную панель задач Windows и показывает вместо неё Dock внизу экрана и строку меню сверху, как на Mac.

## Что умеет
- **Dock** с закреплёнными и запущенными программами, увеличением иконок при наведении и подписями.
- **Строка меню**: Пуск, название активного приложения, поиск, часы с центром уведомлений.
- В полноэкранных играх и видео Dock прячется, развёрнутые окна под него не заходят.
- При выходе прежняя панель задач возвращается.`,
  },
  {
    id: 'minipets',
    title: 'MiniPets',
    tagline: 'Питомцы прыгают по панели задач, болтают и едят печеньки',
    category: 'app',
    status: 'release',
    version: '1.1',
    accent: '#ffc79a',
    icon: 'img/minipets/icon.png',
    shots: ['img/minipets/cover.png', 'img/minipets/hats.png', 'img/minipets/menu.png'],
    platforms: ['Windows'],
    tags: ['C', 'Rust', 'Win32', 'Material You'],
    order: 12,
    downloads: [
      { os: 'windows', label: 'mini_pet.exe', url: 'https://github.com/keysliong/MiniPets/releases/latest/download/mini_pet.exe', size: 2101917 },
    ],
    links: [
      { label: 'Скачать для Windows', url: 'https://github.com/keysliong/MiniPets/releases/latest/download/mini_pet.exe', primary: true },
      { label: 'Страница проекта', url: 'https://keysliong.github.io/minipets/' },
      { label: 'GitHub', url: 'https://github.com/keysliong/MiniPets' },
    ],
    description: `Твоё фото живёт на панели задач: ходит-вприсядку, прыгает как желе, таскается мышью и подружится с другими питомцами.

## Что умеют
- **Живая физика**: разгон и наклон при ходьбе, пружинное приземление, броски мышью с закруткой, толкучка между питомцами.
- **Разговоры**: питомцы подходят друг к другу и болтают — 24 сценария диалогов на трёх языках.
- **Гладенье**: подержи курсор на питомце полторы секунды — зажмурится, замурчит, всплывут сердечки.
- **Шесть печенек**: Орео бодрит ленивой подачей, красный бархат разгоняет, пряничный человечек пугает («Он живой!!»).
- **Сон ночью**: с 23:00 до 7:00 питомцы спят на панели задач («Zzz...»), клик будит, утром здороваются.
- **Напоминания**: «13:00 Пора обедать!» или «каждые 90 минут попей водички» — питомец подпрыгнет и напомнит.
- **Мячик**: брось мяч из меню — питомцы гоняются за ним и пинают друг другу.
- **Праздники**: новогодние шапки в декабре и шляпы ведьмы на Хэллоуин.
- **Размер облачка** настраивается, а в полноэкранных играх и видео питомцы прячутся.
- **Реакции на систему**: смена громкости, долгое отсутствие за компьютером, полноэкранные игры и смена мониторов.
- **Material You**: палитра меню и пузырей строится из цвета твоей фотографии, тема тянется за Windows.
- **Три языка**: русский, English, polski.`,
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
