# Food Ordering System API

NestJS backend for a food ordering platform (users, OTP, products, cart, orders, RBAC, and queue-based order processing).

## Tech Stack
- NestJS + TypeScript
- PostgreSQL + TypeORM
- JWT auth (access + refresh)
- Redis (OTP storage)
- RabbitMQ (OTP + order processing)

## Setup
```bash
npm install
```

## Environment
Create a `.env` in `food-ordering-api/` (example):
```
PORT=3000
NODE_ENV=development

DB_HOST=localhost
DB_PORT=5432
DB_USER=postgres
DB_PASS=postgres
DB_NAME=food_ordering

JWT_SECRET=your_jwt_secret
REFRESH_TOKEN_TTL_DAYS=7

OTP_TTL_SECONDS=300

RABBITMQ_URL=amqp://guest:guest@localhost:5672
RABBITMQ_EXCHANGE=otp.exchange
RABBITMQ_QUEUE=otp.send

REDIS_HOST=127.0.0.1
REDIS_PORT=6379
```

## Migrations
```bash
npm run migration:run
```

## Run
```bash
npm run start:dev
```

## Default Admin (migration)
Migration seeds a default admin:
- Email: `admin@food.com`
- Password: `Admin@123`

You can also manually promote a user:
```
UPDATE users SET role='admin' WHERE email='you@example.com';
```

## Auth
- `POST /auth/signup`
- `POST /auth/login`
- `POST /auth/refresh`
- `POST /otp/request`
- `POST /otp/verify`

JWT is required for all other routes:
```
Authorization: Bearer <accessToken>
```

## Products (Admin-only)
- `POST /products`
- `GET /products`
- `GET /products/:id`
- `PATCH /products/:id`
- `DELETE /products/:id`

## Variants (Admin-only)
- `POST /products/:productId/variants`
- `GET /products/:productId/variants`
- `GET /products/variants/:id`
- `PATCH /products/variants/:id`
- `DELETE /products/variants/:id`

## Cart
- `GET /cart`
- `POST /cart/items`
- `PATCH /cart/items/:itemId`
- `DELETE /cart/items/:itemId`
- `DELETE /cart/clear`

## Orders
- `POST /orders` (queues order creation)
- `GET /orders`
- `GET /orders/:id`

## Queue-based Order Processing
`POST /orders` enqueues a job (`orders.create`). Worker creates the order from the active cart.

## Scalability Notes
- Use RabbitMQ workers for async order processing.
- Scale API + workers horizontally (Docker/K8s/PM2 cluster).
- Use DB indexes and pooling to handle high concurrency.
- Keep long-running tasks in background workers.
<p align="center">
  <a href="http://nestjs.com/" target="blank"><img src="https://nestjs.com/img/logo-small.svg" width="120" alt="Nest Logo" /></a>
</p>

[circleci-image]: https://img.shields.io/circleci/build/github/nestjs/nest/master?token=abc123def456
[circleci-url]: https://circleci.com/gh/nestjs/nest

  <p align="center">A progressive <a href="http://nodejs.org" target="_blank">Node.js</a> framework for building efficient and scalable server-side applications.</p>
    <p align="center">
<a href="https://www.npmjs.com/~nestjscore" target="_blank"><img src="https://img.shields.io/npm/v/@nestjs/core.svg" alt="NPM Version" /></a>
<a href="https://www.npmjs.com/~nestjscore" target="_blank"><img src="https://img.shields.io/npm/l/@nestjs/core.svg" alt="Package License" /></a>
<a href="https://www.npmjs.com/~nestjscore" target="_blank"><img src="https://img.shields.io/npm/dm/@nestjs/common.svg" alt="NPM Downloads" /></a>
<a href="https://circleci.com/gh/nestjs/nest" target="_blank"><img src="https://img.shields.io/circleci/build/github/nestjs/nest/master" alt="CircleCI" /></a>
<a href="https://discord.gg/G7Qnnhy" target="_blank"><img src="https://img.shields.io/badge/discord-online-brightgreen.svg" alt="Discord"/></a>
<a href="https://opencollective.com/nest#backer" target="_blank"><img src="https://opencollective.com/nest/backers/badge.svg" alt="Backers on Open Collective" /></a>
<a href="https://opencollective.com/nest#sponsor" target="_blank"><img src="https://opencollective.com/nest/sponsors/badge.svg" alt="Sponsors on Open Collective" /></a>
  <a href="https://paypal.me/kamilmysliwiec" target="_blank"><img src="https://img.shields.io/badge/Donate-PayPal-ff3f59.svg" alt="Donate us"/></a>
    <a href="https://opencollective.com/nest#sponsor"  target="_blank"><img src="https://img.shields.io/badge/Support%20us-Open%20Collective-41B883.svg" alt="Support us"></a>
  <a href="https://twitter.com/nestframework" target="_blank"><img src="https://img.shields.io/twitter/follow/nestframework.svg?style=social&label=Follow" alt="Follow us on Twitter"></a>
</p>
  <!--[![Backers on Open Collective](https://opencollective.com/nest/backers/badge.svg)](https://opencollective.com/nest#backer)
  [![Sponsors on Open Collective](https://opencollective.com/nest/sponsors/badge.svg)](https://opencollective.com/nest#sponsor)-->

## Description

[Nest](https://github.com/nestjs/nest) framework TypeScript starter repository.

## Project setup

$ npm install
