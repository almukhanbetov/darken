# Skill: Event Rental Platform

Платформа аренды мебели, посуды и декора для мероприятий.

## Назначение

Этот skill описывает правила создания полноценного веб-приложения для компании, занимающейся прокатом оборудования и реквизита для мероприятий (свадьбы, корпоративы, банкеты, фотосессии). Все решения — архитектурные, визуальные и по данным — принимаются самостоятельно, без копирования чужих сайтов.

---

## Стек технологий

| Слой | Технология |
|---|---|
| Frontend | React 18 + Vite + TypeScript |
| UI-библиотека | Tailwind CSS v3 |
| Состояние | Zustand |
| Роутинг | React Router v6 |
| HTTP-клиент | Axios |
| Backend | Go 1.22 + Gin |
| База данных | PostgreSQL 16 |
| Миграции | golang-migrate |
| Контейнеризация | Docker Compose |
| Авторизация | JWT (access + refresh токены) |

---

## Структура монорепозитория

```
event-rental-platform/
├── frontend/                  # React-приложение
│   ├── src/
│   │   ├── api/               # Axios-клиенты по доменам
│   │   ├── components/        # Переиспользуемые UI-компоненты
│   │   │   ├── ui/            # Атомарные: Button, Input, Badge, Modal
│   │   │   └── layout/        # Header, Footer, PageWrapper
│   │   ├── features/          # Фичи по доменам
│   │   │   ├── catalog/       # Каталог товаров
│   │   │   ├── cart/          # Корзина
│   │   │   ├── order/         # Оформление заявки
│   │   │   └── admin/         # Административная панель
│   │   ├── pages/             # Страницы-маршруты
│   │   ├── store/             # Zustand-сторы
│   │   ├── types/             # Глобальные TypeScript-типы
│   │   ├── utils/             # Вспомогательные функции
│   │   └── main.tsx
│   ├── public/
│   ├── index.html
│   ├── vite.config.ts
│   ├── tailwind.config.ts
│   └── package.json
│
├── backend/                   # Go-сервис
│   ├── cmd/
│   │   └── server/
│   │       └── main.go        # Точка входа
│   ├── internal/
│   │   ├── handler/           # HTTP-обработчики (Gin)
│   │   ├── service/           # Бизнес-логика
│   │   ├── repository/        # Работа с БД
│   │   ├── model/             # Доменные модели
│   │   ├── dto/               # Request/Response структуры
│   │   ├── middleware/         # Auth, CORS, Logger
│   │   └── config/            # Загрузка конфига из .env
│   ├── migrations/            # SQL-файлы миграций
│   ├── go.mod
│   └── go.sum
│
├── docker-compose.yml
├── docker-compose.prod.yml
├── .env.example
├── .gitignore
└── README.md
```

---

## 1. Главная страница (`/`)

### Hero-блок
- Полноэкранный баннер с заголовком и подзаголовком о прокате реквизита.
- Кнопки: «Перейти в каталог» → `/catalog` и «Оставить заявку» → прокрутка к форме.
- Фоновое изображение или градиент — без копирования чужих фото.

### Популярные товары
- Горизонтальный слайдер или сетка из 8 карточек.
- Данные: запрос `GET /api/v1/products?popular=true&limit=8`.
- Карточка: фото, название, цена/сутки, кнопка «В корзину».

### Категории
- Визуальная плитка из 7 категорий с иконками/иллюстрациями и названиями.
- Клик → `/catalog?category=<slug>`.

### Преимущества
- 4–6 блоков: доставка и монтаж, большой ассортимент, аренда от 1 дня, поддержка 24/7 и т.п.
- Иконки SVG, заголовок, короткое описание.

### Блок контактов
- Телефон, email, адрес, карта (iframe или статическая заглушка).
- Форма быстрого обратного звонка: имя + телефон → `POST /api/v1/callbacks`.

### Footer
- Логотип, навигация, соцсети, копирайт.

---

## 2. Каталог (`/catalog`)

### Категории (sidebar или табы)
```
Столы | Стулья | Посуда | Текстиль | Декор | Освещение | Фотозоны
```

### Поиск
- Строка поиска с debounce 300 мс.
- Параметр URL: `?q=текст` — поиск серверный, `GET /api/v1/products?q=...`.

### Фильтры
- **Категория**: чекбоксы или табы.
- **Цена**: двойной слайдер (min/max), параметры `price_from` и `price_to`.
- **Наличие**: переключатель «Только в наличии» (`in_stock=true`).
- Все фильтры синхронизировать с URL-параметрами (shareable-ссылки).

### Список товаров
- Сетка 3–4 колонки на десктопе, 2 на планшете, 1 на мобильном.
- Пагинация: кнопка «Загрузить ещё» или страничная.
- Скелетон-лоудер во время загрузки.

### Карточка товара в каталоге
- Фото (aspect-ratio 4/3).
- Название.
- Цена аренды в сутки (например, «1 200 ₸/сут»).
- Остаток: «Доступно: N шт.» или «Нет в наличии» (badge).
- Кнопка «В корзину» — деактивирована если `stock = 0`.
- Клик по карточке → `/catalog/products/:id`.

---

## 3. Карточка товара (`/catalog/products/:id`)

### Галерея
- Главное фото + миниатюры.
- Lightbox при клике на фото.

### Информация
- Название, категория (тег-ссылка).
- Цена: `X ₸ / сутки`.
- Остаток: `Доступно: N шт.`.
- Описание (multiline text).
- Счётчик выбора количества (1 ≤ qty ≤ stock).
- Кнопка «Добавить в корзину» — добавляет qty единиц.

### Похожие товары
- 4 товара из той же категории (исключая текущий).
- Запрос: `GET /api/v1/products?category=<slug>&exclude=<id>&limit=4`.

---

## 4. Корзина (`/cart`) и заявка (`/order`)

### Корзина — страница `/cart`
- Список позиций: фото (миниатюра), название, цена/сут, счётчик кол-ва, стоимость строки, кнопка удаления.
- Итоговая стоимость = сумма (цена × количество) — за 1 сутки; указать, что финальная цена зависит от дат.
- Кнопка «Оформить заявку» → `/order`.
- Пустая корзина: иллюстрация + ссылка в каталог.

### Состояние корзины
- Хранить в Zustand + localStorage (без авторизации).
- Синхронизировать наличие при открытии корзины: `POST /api/v1/cart/validate` (передать items, получить актуальный stock).

### Форма заявки — страница `/order`
- Поля:
  - Имя (required)
  - Телефон (required, валидация формата)
  - Email (optional)
  - Дата начала аренды (datepicker, required)
  - Дата окончания аренды (datepicker, required, > дата начала)
  - Адрес доставки (required)
  - Комментарий (textarea, optional)
- Перечень товаров из корзины (read-only).
- Итоговая сумма с учётом дней аренды.
- Кнопка «Отправить заявку» → `POST /api/v1/orders`.

### Страница успеха
- После успешной отправки: редирект на `/order/success`.
- Показать номер заявки, сводку, текст «Мы свяжемся с вами в течение 1 часа».
- Очистить корзину.

---

## 5. Административная панель (`/admin`)

### Авторизация
- Отдельная страница входа `/admin/login`.
- `POST /api/v1/admin/login` → JWT.
- Хранить токен в httpOnly cookie или localStorage (выбрать один способ и придерживаться).
- Защищённые маршруты: ProtectedRoute-компонент, редирект на `/admin/login` если нет токена.

### Управление товарами (`/admin/products`)
- Таблица: фото-миниатюра, название, категория, цена, остаток, статус (активен/скрыт), действия.
- Кнопка «Добавить товар» → модальное окно или страница `/admin/products/new`.
- Редактирование: `/admin/products/:id/edit`.
- Удаление: мягкое (флаг `deleted_at`), с подтверждением.

### Форма товара (создание/редактирование)
- Название, описание, категория (select), цена/сут, остаток, статус.
- Загрузка фотографий: `POST /api/v1/admin/uploads` (multipart), хранить пути в массиве.
- Первое фото — главное.

### Управление категориями (`/admin/categories`)
- CRUD-таблица: название, slug, иконка (URL или SVG), порядок сортировки.

### Заявки клиентов (`/admin/orders`)
- Таблица с фильтром по статусу и датам.
- Колонки: №, дата, клиент, телефон, товары (кол-во позиций), сумма, статус.
- Просмотр заявки: полный список позиций, данные клиента, комментарий, даты аренды.

### Статусы заявки
```
new → confirmed → rented → completed
         ↓
      cancelled
```
- Смена статуса: кнопки или select в карточке заявки.
- `PATCH /api/v1/admin/orders/:id/status` → `{ "status": "confirmed" }`.

---

## 6. Backend: REST API

### Базовые правила
- Все маршруты с префиксом `/api/v1/`.
- Content-Type: `application/json`.
- Ошибки: `{ "error": "message", "code": "ERROR_CODE" }` + HTTP-статус.
- Успех: данные напрямую или `{ "data": ..., "meta": { "total": N, "page": N, "limit": N } }`.

### Публичные эндпоинты

| Метод | Путь | Описание |
|---|---|---|
| GET | `/api/v1/categories` | Список категорий |
| GET | `/api/v1/products` | Каталог (query: category, q, price_from, price_to, in_stock, popular, page, limit) |
| GET | `/api/v1/products/:id` | Карточка товара |
| POST | `/api/v1/cart/validate` | Проверить наличие позиций корзины |
| POST | `/api/v1/orders` | Создать заявку |
| POST | `/api/v1/callbacks` | Заявка на обратный звонок |

### Административные эндпоинты (требуют JWT)

| Метод | Путь | Описание |
|---|---|---|
| POST | `/api/v1/admin/login` | Вход |
| GET/POST | `/api/v1/admin/products` | Список / создание товара |
| GET/PUT/DELETE | `/api/v1/admin/products/:id` | Просмотр / редактирование / удаление |
| POST | `/api/v1/admin/uploads` | Загрузка фото |
| GET/POST | `/api/v1/admin/categories` | Список / создание категории |
| PUT/DELETE | `/api/v1/admin/categories/:id` | Редактирование / удаление |
| GET | `/api/v1/admin/orders` | Список заявок (query: status, date_from, date_to) |
| GET | `/api/v1/admin/orders/:id` | Карточка заявки |
| PATCH | `/api/v1/admin/orders/:id/status` | Смена статуса |
| GET | `/api/v1/admin/callbacks` | Список обратных звонков |

### Слои backend

```
handler → service → repository → PostgreSQL
```

- **handler**: парсинг запроса, валидация DTO, вызов сервиса, формирование ответа.
- **service**: бизнес-логика, оркестрация нескольких репозиториев, трансформация в DTO.
- **repository**: SQL-запросы через `database/sql` или `sqlx`, возвращают доменные модели.
- **model**: структуры, отражающие таблицы БД (теги `db:`).
- **dto**: структуры запросов/ответов API (теги `json:`, `validate:`).
- **middleware**: JWT-проверка, CORS (разрешить фронтенд-origin из .env), логирование запросов.
- **config**: загрузка всех настроек из переменных окружения через `os.Getenv` или `godotenv`.

---

## 7. База данных: PostgreSQL

### Таблицы

```sql
-- Категории
categories (
  id          SERIAL PRIMARY KEY,
  name        VARCHAR(100) NOT NULL,
  slug        VARCHAR(100) UNIQUE NOT NULL,
  icon_url    TEXT,
  sort_order  INT DEFAULT 0,
  created_at  TIMESTAMPTZ DEFAULT now()
)

-- Товары
products (
  id           SERIAL PRIMARY KEY,
  category_id  INT REFERENCES categories(id),
  name         VARCHAR(255) NOT NULL,
  description  TEXT,
  price_per_day NUMERIC(10,2) NOT NULL,
  stock        INT NOT NULL DEFAULT 0,
  is_active    BOOLEAN DEFAULT true,
  is_popular   BOOLEAN DEFAULT false,
  images       TEXT[],          -- массив URL
  created_at   TIMESTAMPTZ DEFAULT now(),
  updated_at   TIMESTAMPTZ DEFAULT now(),
  deleted_at   TIMESTAMPTZ      -- мягкое удаление
)

-- Заявки
orders (
  id           SERIAL PRIMARY KEY,
  client_name  VARCHAR(255) NOT NULL,
  phone        VARCHAR(30) NOT NULL,
  email        VARCHAR(255),
  address      TEXT NOT NULL,
  start_date   DATE NOT NULL,
  end_date     DATE NOT NULL,
  comment      TEXT,
  total_amount NUMERIC(12,2),
  status       VARCHAR(20) NOT NULL DEFAULT 'new',
  created_at   TIMESTAMPTZ DEFAULT now(),
  updated_at   TIMESTAMPTZ DEFAULT now()
)

-- Позиции заявки
order_items (
  id           SERIAL PRIMARY KEY,
  order_id     INT REFERENCES orders(id) ON DELETE CASCADE,
  product_id   INT REFERENCES products(id),
  product_name VARCHAR(255) NOT NULL,   -- snapshot на момент заказа
  price_per_day NUMERIC(10,2) NOT NULL, -- snapshot
  quantity     INT NOT NULL,
  subtotal     NUMERIC(12,2) NOT NULL
)

-- Обратные звонки
callbacks (
  id         SERIAL PRIMARY KEY,
  name       VARCHAR(255) NOT NULL,
  phone      VARCHAR(30) NOT NULL,
  is_handled BOOLEAN DEFAULT false,
  created_at TIMESTAMPTZ DEFAULT now()
)

-- Администраторы
admins (
  id            SERIAL PRIMARY KEY,
  username      VARCHAR(100) UNIQUE NOT NULL,
  password_hash TEXT NOT NULL,
  created_at    TIMESTAMPTZ DEFAULT now()
)
```

### Правила работы с БД
- Пароли хранить только в виде bcrypt-хэша (cost=12).
- `deleted_at IS NULL` — добавлять во все публичные запросы к `products`.
- Индексы: `products(category_id)`, `products(is_active, is_popular)`, `orders(status)`, `orders(created_at)`.
- Миграции нумеровать: `001_init.up.sql`, `001_init.down.sql`, `002_seed.up.sql` и т.д.

### Сид-данные (002_seed)
Добавить демо-данные:
- 7 категорий с реалистичными названиями на русском.
- 30–40 товаров, распределённых по категориям, с ценами и остатками.
- 1 учётная запись администратора (username: `admin`, пароль задаётся через env при сиде).

---

## 8. Docker Compose

### `docker-compose.yml` (разработка)

```yaml
services:
  db:
    image: postgres:16-alpine
    env_file: .env
    volumes:
      - pg_data:/var/lib/postgresql/data
    ports:
      - "5432:5432"
    healthcheck:
      test: ["CMD-SHELL", "pg_isready -U $POSTGRES_USER"]
      interval: 5s
      timeout: 5s
      retries: 5

  backend:
    build: ./backend
    env_file: .env
    ports:
      - "8080:8080"
    depends_on:
      db:
        condition: service_healthy
    volumes:
      - ./backend/uploads:/app/uploads

  frontend:
    build:
      context: ./frontend
      args:
        VITE_API_URL: ${VITE_API_URL}
    ports:
      - "3000:80"
    depends_on:
      - backend

volumes:
  pg_data:
```

---

## 9. Файл `.env.example`

```dotenv
# PostgreSQL
POSTGRES_HOST=db
POSTGRES_PORT=5432
POSTGRES_USER=rental_user
POSTGRES_PASSWORD=change_me
POSTGRES_DB=rental_db

# Backend
PORT=8080
JWT_SECRET=change_me_to_random_string_32_chars
CORS_ALLOWED_ORIGIN=http://localhost:3000
UPLOADS_DIR=/app/uploads
ADMIN_SEED_PASSWORD=change_me_admin_password

# Frontend (Vite)
VITE_API_URL=http://localhost:8080
```

---

## 10. Дизайн-система

### Цветовая палитра
Выбрать одну схему и придерживаться её во всём проекте. Пример нейтрально-элегантной палитры:
- **Primary**: `#1C1C2E` (тёмно-синий) — кнопки, акценты.
- **Secondary**: `#C9A96E` (золотистый) — выделение цен, декоративные элементы.
- **Background**: `#F8F7F4` (тёплый белый).
- **Surface**: `#FFFFFF`.
- **Text primary**: `#1C1C2E`.
- **Text secondary**: `#6B7280`.
- **Success**: `#16A34A`.
- **Error**: `#DC2626`.

### Типографика
- Заголовки: Inter или Montserrat (Google Fonts).
- Основной текст: Inter, 16px, line-height 1.5.

### Компоненты
- Скруглённые кнопки (border-radius 8px).
- Карточки с тенью `shadow-md` и `hover:shadow-lg`.
- Отступы по 8px-сетке (4, 8, 12, 16, 24, 32, 48, 64).

### Адаптивность (Tailwind breakpoints)
- `sm` (640px): мобильный.
- `md` (768px): планшет.
- `lg` (1024px): десктоп.
- Навигация: бургер-меню на `< lg`.

---

## 11. Правила для Claude Code

### Что создавать в первую очередь
1. `docker-compose.yml`, `.env.example`, `.gitignore`, `README.md`.
2. Backend: миграции БД → модели → репозиторий → сервис → обработчик → маршруты.
3. Frontend: настройка Vite + Tailwind → layout → страницы → компоненты → стор.

### Что не делать
- Не копировать дизайн, тексты, логотип, фото или фирменный стиль сторонних сайтов.
- Не хранить JWT_SECRET, пароли и строки подключения в исходном коде — только через .env.
- Не коммитить `.env` — только `.env.example`.
- Не писать бизнес-логику в handler-слое.
- Не писать SQL-запросы в service-слое.
- Не использовать `any` в TypeScript без крайней необходимости.
- Не добавлять `console.log` в production-код (использовать логгер на бэкенде).

### Обязательные проверки перед завершением задачи
- [ ] `docker-compose up --build` проходит без ошибок.
- [ ] Миграции применяются автоматически при старте backend.
- [ ] `GET /api/v1/products` возвращает данные из сида.
- [ ] Форма заявки проходит валидацию и сохраняется в БД.
- [ ] Административный вход работает, защищённые маршруты недоступны без токена.
- [ ] Проект открывается на мобильном (375px) без горизонтального скролла.

### Стиль кода

**Go:**
- Ошибки оборачивать с контекстом: `fmt.Errorf("service.GetProducts: %w", err)`.
- Возвращать ошибку, не паниковать.
- Интерфейсы для репозиториев и сервисов — для тестируемости.

**TypeScript / React:**
- Функциональные компоненты + хуки.
- Props типизировать через `interface`, не `type` (исключение — union types).
- Импорты: внешние библиотеки → внутренние модули → стили.
- Файлы компонентов: `PascalCase.tsx`, утилиты: `camelCase.ts`.

### Именование API-ответов
- snake_case в JSON (`price_per_day`, `start_date`).
- camelCase в TypeScript-интерфейсах (`pricePerDay`, `startDate`).
- Конвертация на уровне `api/` клиента (camelCase-keys или ручной маппинг).

---

## 12. README.md — обязательные разделы

```markdown
# Event Rental Platform

## Быстрый старт

cp .env.example .env
# Отредактируйте .env: установите надёжные пароли и секреты
docker-compose up --build

# Приложение доступно:
# Frontend: http://localhost:3000
# Backend API: http://localhost:8080/api/v1
# Admin panel: http://localhost:3000/admin

## Структура проекта
## Переменные окружения
## Миграции
## API-документация (краткая)
## Разработка без Docker
```

---

## Контрольный список готовности проекта

- [ ] Все 7 страниц/разделов реализованы и доступны.
- [ ] Корзина сохраняется между перезагрузками (localStorage).
- [ ] Фотографии товаров загружаются и отображаются.
- [ ] Смена статуса заявки работает в админке.
- [ ] .env.example содержит все необходимые переменные.
- [ ] .gitignore закрывает .env, node_modules, uploads/, бинарники Go.
- [ ] README.md позволяет запустить проект с нуля за 3 команды.
