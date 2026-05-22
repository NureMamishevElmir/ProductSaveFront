# ProductSave Front

Сучасний клієнт для ProductSave API на **React 18 + TypeScript + Vite + Tailwind CSS**.

## Запуск

```bash
npm install
npm run dev
```

Dev-сервер: http://localhost:5173
Vite проксує `/api` → `http://localhost:8080` (Web.Api).
Якщо бекенд на іншому порту — змініть `server.proxy` у `vite.config.ts`.

## Команди

| Команда         | Опис                          |
| --------------- | ----------------------------- |
| `npm run dev`   | Запуск dev-сервера            |
| `npm run build` | Production-збірка у `dist/`   |
| `npm run preview` | Перегляд продакшн-збірки   |
| `npm run lint`  | TypeScript type-check         |

## Можливості

- JWT-аутентифікація (телефон + пароль) із збереженням токена в `localStorage`.
- Захищені роути та обмеження за ролями (`Admin`, `Manager`, `Worker`).
- Сторінки CRUD: продукти, партії, склади, сенсори, виміри, користувачі, профіль.
- Адаптивний інтерфейс із сайдбаром, темна тема, плавні анімації, тости.

## Структура

```
src/
├── api/         # axios-клієнт і API-обгортки
├── components/  # перевикористовувані UI-компоненти
├── context/     # AuthContext
├── pages/       # сторінки роутера
├── types/       # TypeScript-типи (відповідають DTO бекенду)
├── utils/       # формат, JWT-декодер
├── App.tsx      # маршрути
└── main.tsx     # точка входу
```
