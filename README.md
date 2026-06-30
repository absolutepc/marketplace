# Marketplace FBS

Маркетплейс с моделью FBS (Fulfillment by Seller): продавцы сами отправляют заказы, платформа предоставляет витрину, модерацию, комиссии и аналитику.

## Стек

- **Frontend:** Next.js 15 (витрина, кабинет продавца, админ-панель)
- **Backend:** NestJS + Prisma
- **БД:** PostgreSQL
- **Кеш:** Redis (docker-compose)

## Структура

```
apps/
  web/      — витрина (порт 3000)
  seller/   — кабинет продавца (порт 3002)
  admin/    — админ-панель (порт 3003)
  api/      — REST API (порт 3001)
packages/
  shared/   — типы, валидация, API-клиент
  ui/       — общие UI-компоненты
```

## Быстрый старт

### 1. Инфраструктура

```bash
docker-compose up -d
cp .env.example .env
```

### 2. Установка и БД

```bash
npm install
npm run db:generate
cd apps/api && npx prisma migrate dev --name init
npm run db:seed
```

### 3. Запуск

```bash
npm run dev
```

- Витрина: http://localhost:3000
- API + Swagger: http://localhost:3001/docs
- Кабинет продавца: http://localhost:3002
- Админ-панель: http://localhost:3003

## Тестовые аккаунты (после seed)

| Роль | Email | Пароль |
|------|-------|--------|
| Admin | admin@marketplace.local | Admin123! |
| Moderator | moderator@marketplace.local | Moderator123! |

## Критический путь MVP

1. Продавец регистрируется → оплачивает регистрацию
2. Добавляет товар → загружает фото → отправляет на модерацию
3. Модератор одобряет товар
4. Покупатель оформляет заказ → оплачивает (mock)
5. Продавец отправляет с трек-номером
6. Покупатель подтверждает получение
7. Комиссия и баланс отражаются в панелях

## Платежи

В dev-режиме используется mock-платёжка (`/v1/payments/mock/...`).  
Webhook YooKassa: `POST /v1/payments/webhook/yookassa`

## Тесты

```bash
npm run test -w @marketplace/api
npm run test:e2e -w @marketplace/api
```

## Документы

- [Оферта для продавцов](docs/legal/seller-offer.md)
- [Оферта для покупателей](docs/legal/buyer-offer.md)
- [Политика возвратов](docs/legal/returns-policy.md)
- [Согласие на обработку ПДн](docs/legal/privacy-policy.md)
