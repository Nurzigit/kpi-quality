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
cp .env.example .env
# впишите в .env JWT_SECRET: openssl rand -hex 32
docker compose up -d --build
# http://localhost:8080
```

Необязательно: `GITHUB_TOKEN` (выше лимит при импорте метрик из GitHub) и `LLM_PROVIDER=anthropic` с `ANTHROPIC_API_KEY` (AI-интерпретация через Claude). Без ключа интерпретация строится по правилам.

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

Калькулятор, история и AI/ML доступны только после входа: сессия хранится в httpOnly-cookie `kpi_session` (JWT, 7 дней), пароли хешируются scrypt.

| Метод | Путь                              | Вход | Описание                                         |
| ----- | --------------------------------- | ---- | ------------------------------------------------ |
| GET   | `/api/health`                     |      | состояние сервиса и БД                           |
| GET   | `/api/kpi/catalog`                |      | справочник KPI, этапы ЖЦ, веса и пороги          |
| POST  | `/api/auth/register`              |      | регистрация                                      |
| POST  | `/api/auth/login`                 |      | вход                                             |
| POST  | `/api/auth/logout`                |      | выход                                            |
| GET   | `/api/auth/me`                    | да   | текущий пользователь                             |
| POST  | `/api/assessments/calculate`      | да   | расчёт Q без сохранения                          |
| POST  | `/api/assessments`                | да   | сохранить оценку проекта                         |
| GET   | `/api/assessments`                | да   | мои последние оценки                             |
| POST  | `/api/ai/ahp`                     | да   | веса групп методом AHP (Саати), проверка CR      |
| POST  | `/api/ai/interpret`               | да   | AI-интерпретация результата и приоритеты         |
| GET   | `/api/ai/forecast`                | да   | прогноз Q по истории проекта и риск              |
| POST  | `/api/integrations/github/import` | да   | автосбор метрик из публичного репозитория GitHub |

## Языки

Основной язык — русский. Чтобы добавить казахский или английский, создайте `apps/web/src/i18n/locales/<код>/common.json` и допишите код в `SUPPORTED_LANGUAGES` (`apps/web/src/i18n/index.ts`); переключатель появится сам.
