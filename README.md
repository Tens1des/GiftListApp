# GiftList — социальный вишлист (iOS, React Native CLI)

Тестовое: вишлист с резервами подарков, скидыванием и реалтаймом.

## Что сделано

- **Авторизация**: email + пароль (регистрация и вход).
- **Вишлисты**: создание списков (название, повод), CRUD товаров (название, ссылка, цена, картинка).
- **Шаринг**: у каждого списка уникальная ссылка; просмотр по ссылке **без регистрации**.
- **Резерв**: друг по ссылке может зарезервировать подарок (владелец **не видит**, кто резервировал).
- **Скиды**: несколько друзей могут вносить вклад; прогресс по сумме; владелец **не видит**, кто сколько скинул.
- **Реалтайм**: Socket.io — при резерве или вкладе все зрители списка видят обновление без перезагрузки.
- **Автозаполнение по URL**: в форме добавления товара можно вставить ссылку и нажать «Подтянуть название и картинку» (OG/мета).

## Структура проекта

- `backend/` — Node.js (Express, Socket.io, SQLite). API + WebSockets.
- `GiftListApp/` — React Native CLI, iOS.

## Запуск

### Бэкенд

```bash
cd backend
npm install
npm run dev
```

Сервер: `http://localhost:3000`. База SQLite: `backend/giftlist.db`.

### iOS-приложение

1. В симуляторе бэкенд доступен по `localhost`. На устройстве укажите IP машины с бэкендом в `GiftListApp/src/config.ts` (`API_BASE`, `WS_BASE`).

2. Установка подов и запуск:

```bash
cd GiftListApp
npm install
# Podfile лежит в ios/ — все pod-команды запускаем из ios:
cd ios
export LANG=en_US.UTF-8
bundle install
bundle exec pod install
cd ..
npx react-native run-ios
```

**Важно:** для сборки iOS нужен полный **Xcode** (не только Command Line Tools). Если видите ошибку `xcodebuild requires Xcode`, выполните:

```bash
sudo xcode-select -s /Applications/Xcode.app/Contents/Developer
```

(Xcode должен быть установлен из App Store.)

**Сборка на реальный iPhone:** если появляется ошибка *Signing requires a development team*, откройте `ios/GiftListApp.xcworkspace` в Xcode → таргет GiftListApp → Signing & Capabilities → включите *Automatically manage signing* и выберите Team (Apple ID). Либо запускайте только на симуляторе (подпись не нужна):

```bash
npx react-native run-ios --simulator "iPhone 17"
```

## Тесты

### Бэкенд (backend)

В `backend/` подняты unit- и API-тесты (Node.js `node:test`, in-memory SQLite).

```bash
cd backend
npm install
npm test
```

- **test/auth.test.js** — JWT: `signToken`, `verifyToken`, `authMiddleware`.
- **test/scrape.test.js** — парсинг OG/мета и цены: `extractMeta`, `extractPrice`.
- **test/api.test.js** — HTTP-запросы к приложению: auth (register/login/me), lists CRUD, items, share (by shareId, reserve, contribute), fetch-url.

Для тестов используются переменные: `NODE_ENV=test`, `DATABASE_URL=` (пусто), `DATABASE_PATH=:memory:` (скрипт `npm test` выставляет их сам).

### Приложение (GiftListApp)

```bash
cd GiftListApp
npm test
```

- **__tests__/App.test.tsx** — рендер корневого компонента.
- **__tests__/config.test.ts** — проверка, что `API_BASE` и `WS_BASE` заданы (строка, при `__DEV__` — localhost).

## API (кратко)

- `POST /api/auth/register`, `POST /api/auth/login` — регистрация/вход.
- `GET /api/auth/me` — текущий пользователь (Bearer).
- `GET/POST/PATCH/DELETE /api/lists` — списки пользователя.
- `POST/PATCH/DELETE /api/items` — товары (привязка к списку).
- `GET /api/share/by/:shareId` — **публично** получить список по коду ссылки.
- `POST /api/share/by/:shareId/reserve/:itemId` — зарезервировать (тело: `{ guestName? }`).
- `POST /api/share/by/:shareId/unreserve/:itemId` — снять резерв (только автор резерва или владелец списка, нужен Bearer).
- `POST /api/share/by/:shareId/contribute/:itemId` — вклад (тело: `{ amount, guestName? }`); сумма не может превысить цену товара.
- `POST /api/fetch-url` — автозаполнение по URL (тело: `{ url }` → `{ title?, imageUrl?, price? }`).

WebSocket: подключение к тому же хосту; событие `subscribe` с `shareId`; сервер шлёт `list:updated` при резерве/вкладе.

## Деплой в прод: Render + Supabase

Бэкенд можно задеплоить на **Render**, базу держать в **Supabase** (PostgreSQL). Локально без `DATABASE_URL` по-прежнему используется SQLite.

### 1. Supabase (база данных)

1. Зайдите на [supabase.com](https://supabase.com), создайте проект.
2. **Project Settings** → **Database** → **Connection string** → **URI**. Скопируйте строку вида:
   ```
   postgresql://postgres.[project-ref]:[YOUR-PASSWORD]@aws-0-[region].pooler.supabase.com:6543/postgres
   ```
3. Подставьте вместо `[YOUR-PASSWORD]` пароль от БД (его задают при создании проекта; можно сбросить в том же разделе). **Если в пароле есть символы `@`, `#`, `:`** — замените их на URL-коды (`%40`, `%23`, `%3A`) или задайте пароль без спецсимволов.
4. Эту строку целиком (без переносов и лишних пробелов) добавьте на Render в **Environment** как `DATABASE_URL`. Ошибка `getaddrinfo ENOTFOUND base` обычно значит, что строка обрезана или пароль с `@` разбил URL — проверьте, что хост в строке выглядит как `aws-0-....pooler.supabase.com` или `db....supabase.co`.

Таблицы создадутся автоматически при первом запуске бэкенда (миграции в коде).

### 2. Render (бэкенд)

1. Зайдите на [render.com](https://render.com), зарегистрируйтесь.
2. **New** → **Web Service**.
3. Подключите репозиторий (GitHub). В качестве **Root Directory** укажите `backend`.
4. **Build & Deploy:**
   - **Build Command:** `npm install`
   - **Start Command:** `npm start`
   - **Runtime:** Node.
5. **Environment** (переменные окружения):
   - `JWT_SECRET` — длинная случайная строка (минимум 32 символа).
   - `DATABASE_URL` — строка подключения из Supabase (из шага 1).
6. Сохраните и дождитесь деплоя. Render сам задаёт `PORT`.
7. В разделе сервиса скопируйте **URL** (например `https://giftlist-backend.onrender.com`).

**Проверка:** откройте в браузере `https://ВАШ-URL/health`. Должен вернуться `{"ok":true}`.

### 3. Vercel (опционально)

Vercel ориентирован на serverless-функции и не подходит для длительно работающего Node-сервера с WebSockets (Socket.io). Бэкенд этого проекта нужно держать на **Render** (или Railway, Fly.io и т.п.). Фронт или статику при желании можно раздавать с Vercel, но для мобильного приложения (React Native) это не обязательно.

### 4. Приложение (iOS) — указать URL бэкенда

Перед сборкой **релиза** (не dev) приложение должно ходить на ваш бэкенд в проде.

1. Откройте `GiftListApp/src/config.ts`.
2. Замените `PRODUCTION_API_URL` на URL вашего бэкенда (без слэша в конце), например:
   ```ts
   const PRODUCTION_API_URL = 'https://giftlist-backend.up.railway.app';
   ```
3. Соберите релиз:
   ```bash
   cd GiftListApp
   npx react-native run-ios --configuration Release
   ```
   Или в Xcode: Product → Scheme → Edit Scheme → Run → Build Configuration → Release.

В режиме **development** (`__DEV__ === true`) по-прежнему используется `localhost:3000`; в Release — ваш `PRODUCTION_API_URL` (и WebSocket подставится сам: `wss://...` для `https://...`).

### 5. Краткий чек-лист

- [ ] В Supabase создан проект, скопирована строка подключения.
- [ ] На Render создан Web Service из папки `backend`, заданы `JWT_SECRET` и `DATABASE_URL`.
- [ ] `GET https://ВАШ-URL/health` возвращает `{"ok":true}`.
- [ ] В `GiftListApp/src/config.ts` в `PRODUCTION_API_URL` указан URL с Render.
- [ ] Собран релиз приложения и проверены регистрация, вход и вишлисты.

## Плюсом (как в ТЗ)

Автозаполнение по ссылке: вставка URL товара → кнопка «Подтянуть название и картинку» → подставляются название, картинка и по возможности цена (OG-теги и JSON-LD).
