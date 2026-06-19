# Event Rental Platform

Платформа онлайн-аренды мебели, посуды и декора для мероприятий.

## Стек

- **Frontend**: React 18 + Vite + TypeScript + Tailwind CSS
- **Backend**: Go 1.22 + Gin
- **БД**: PostgreSQL 16
- **Инфраструктура**: Docker Compose

## Быстрый старт

```bash
# 1. Скопируйте и настройте переменные окружения
cp .env.example .env
# Откройте .env и установите надёжные пароли и JWT_SECRET

# 2. Запустите все сервисы
docker-compose up --build

# 3. Готово
```

| Сервис | Адрес |
|---|---|
| Сайт (frontend) | http://localhost:3000 |
| Backend API | http://localhost:8080/api/v1 |
| Административная панель | http://localhost:3000/admin |
| PostgreSQL | localhost:5432 |

Учётные данные администратора задаются через `ADMIN_SEED_PASSWORD` в `.env`.

## Структура проекта

```
event-rental-platform/
├── frontend/          # React-приложение
├── backend/           # Go-сервис (Gin)
│   └── migrations/    # SQL-миграции (автоприменяются при старте)
├── docker-compose.yml
├── .env.example
└── README.md
```

Подробная архитектура описана в [.claude/skills/event-rental-platform/SKILL.md](.claude/skills/event-rental-platform/SKILL.md).

## Переменные окружения

Все переменные описаны в `.env.example`. Файл `.env` **не коммитится в git**.

| Переменная | Описание |
|---|---|
| `POSTGRES_*` | Параметры подключения к PostgreSQL |
| `JWT_SECRET` | Секрет для подписи токенов (минимум 32 символа) |
| `CORS_ALLOWED_ORIGIN` | Origin фронтенда для CORS |
| `UPLOADS_DIR` | Директория для загружаемых фото товаров |
| `ADMIN_SEED_PASSWORD` | Пароль первого администратора |
| `VITE_API_URL` | URL backend API для фронтенда |

## Разработка без Docker

### Backend

```bash
cd backend
cp ../.env.example ../.env   # настройте POSTGRES_HOST=localhost
go run ./cmd/server
```

### Frontend

```bash
cd frontend
npm install
npm run dev
```

## Миграции

Миграции применяются автоматически при старте backend-контейнера.

Для ручного запуска:

```bash
# внутри контейнера backend
./migrate up

# откат последней миграции
./migrate down 1
```

## API

Базовый URL: `/api/v1`

Краткий список публичных эндпоинтов:

| Метод | Путь | Описание |
|---|---|---|
| GET | `/products` | Каталог товаров |
| GET | `/products/:id` | Карточка товара |
| GET | `/categories` | Список категорий |
| POST | `/orders` | Создать заявку |
| POST | `/cart/validate` | Проверить наличие |
| POST | `/callbacks` | Обратный звонок |

Административные эндпоинты (`/admin/*`) требуют JWT-заголовка `Authorization: Bearer <token>`.
