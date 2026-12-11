# KPI Quality

Веб-приложение к магистерской диссертации **«Разработка метода, основанного на показателях (KPI), для оценки качества программных проектов»** (Турман Н.Р., МИТУ, Алматы).

Сайт объясняет метод и даёт его попробовать: KPI четырёх групп (временные, стоимостные, качественные, процессные) нормализуются, взвешиваются и сводятся в интегральный показатель качества **Q**.

## Стек

MERN + TypeScript: React 19 + Vite + Tailwind CSS 4, Node.js + Express 5, MongoDB 8 + Mongoose, Zod. Docker Compose, Nginx, GitHub Actions.

## Структура

```
apps/web        React-приложение (страницы, компоненты, i18n)
apps/api        REST API (модули: health, kpi, assessments)
packages/core   Ядро метода: справочник KPI, нормализация, расчёт Q, схемы валидации
docker/         Dockerfile'ы и конфиг Nginx
```

Формулы метода живут только в `packages/core`, их используют и сайт, и API.

## Запуск

Весь проект в Docker (продакшен-сборка):

```bash
docker compose up -d --build
# http://localhost:8080
```

Разработка с hot reload в Docker:

```bash
docker compose -f docker-compose.dev.yml up
# сайт http://localhost:5173, API http://localhost:4000
```

Без Docker (нужны Node.js ≥ 22.22 и запущенная MongoDB):

```bash
npm install
cp .env.example .env   # поправьте MONGO_URI на mongodb://localhost:27017/kpi_quality
npm run build -w @kpi/core
npm run dev:api        # в одном терминале
npm run dev:web        # в другом
```

## Проверки

```bash
npm run lint && npm run typecheck && npm test && npm run build
```

## API

| Метод | Путь                         | Описание                                |
| ----- | ---------------------------- | --------------------------------------- |
| GET   | `/api/health`                | состояние сервиса и БД                  |
| GET   | `/api/kpi/catalog`           | справочник KPI, этапы ЖЦ, веса и пороги |
| POST  | `/api/assessments/calculate` | расчёт Q без сохранения                 |
| POST  | `/api/assessments`           | сохранить оценку проекта                |
| GET   | `/api/assessments`           | последние оценки                        |

## Языки

Основной язык — русский. Чтобы добавить казахский или английский, создайте `apps/web/src/i18n/locales/<код>/common.json` и допишите код в `SUPPORTED_LANGUAGES` (`apps/web/src/i18n/index.ts`); переключатель появится сам.
