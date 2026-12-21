
src/
├── app.module.ts
├── main.ts
│
├── common/
│   ├── decorators/
│   ├── filters/
│   ├── guards/
│   ├── interceptors/
│   ├── pipes/
│   └── interfaces/
│
├── config/
│   ├── config.module.ts
│   └── env.validation.ts
│
├── database/
│   └── database.module.ts
│
├── redis/
│   └── redis.module.ts
│
├── auth/
│   ├── auth.module.ts
│   ├── auth.controller.ts
│   ├── auth.service.ts
│   └── strategies/
│
├── clients/
│   ├── clients.module.ts
│   ├── clients.controller.ts
│   └── clients.service.ts
│
├── api-keys/
│   ├── api-keys.module.ts
│   ├── api-keys.controller.ts
│   └── api-keys.service.ts
│
├── upstreams/
│   ├── upstreams.module.ts
│   ├── upstreams.controller.ts
│   └── upstreams.service.ts
│
├── routes/
│   ├── routes.module.ts
│   ├── routes.controller.ts
│   └── routes.service.ts
│
├── gateway/
│   ├── gateway.module.ts
│   ├── gateway.controller.ts
│   ├── gateway.service.ts
│   └── proxy.service.ts
│
├── rate-limiting/
│   ├── rate-limiting.module.ts
│   └── rate-limiting.service.ts
│
├── caching/
│   ├── caching.module.ts
│   └── caching.service.ts
│
└── analytics/
    ├── analytics.module.ts
    ├── analytics.controller.ts
    └── analytics.service.ts
