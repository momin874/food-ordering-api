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

## Docker Setup (Postgres, Redis, RabbitMQ)
This repo includes `docker-compose.yml` with required services.

Start services:
```bash
docker compose up -d
```

Stop services:
```bash
docker compose down
```

RabbitMQ UI:
- http://localhost:15672 (guest/guest)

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

## Routes
Public:
- `POST /auth/signup`
- `POST /auth/login`
- `POST /auth/refresh`
- `POST /otp/request`
- `POST /otp/verify`
- `GET /products`
- `GET /products/:id`
- `GET /products/:productId/variants`
- `GET /products/variants/:id`

JWT required for user and admin routes:
```
Authorization: Bearer <accessToken>
```

User-only (JWT required):
- `GET /cart`
- `POST /cart/items`
- `PATCH /cart/items/:itemId`
- `DELETE /cart/items/:itemId`
- `DELETE /cart/clear`
- `POST /orders`
- `GET /orders`
- `GET /orders/:id`

Admin-only (JWT + role=admin):
- `POST /products`
- `PATCH /products/:id`
- `DELETE /products/:id`
- `POST /products/:productId/variants`
- `PATCH /products/variants/:id`
- `DELETE /products/variants/:id`

## Queue-based Order Processing
`POST /orders` enqueues a job (`orders.create`). Worker creates the order from the active cart.

## Scalability Suggestions
- Horizontal scaling: run multiple API instances behind a load balancer.
- Database performance: add targeted indexes, use connection pooling, and consider read replicas for read-heavy endpoints.
- Caching: cache product catalog and other read-heavy responses in Redis to reduce DB load.
