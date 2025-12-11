# 🚀 Деплой приложения

## Платформы для деплоя

### Railway (рекомендуется)

1. Создайте аккаунт на https://railway.app
2. Создайте новый проект
3. Подключите GitHub репозиторий
4. Railway автоматически определит `nixpacks.toml` и `railway.json`
5. Приложение будет автоматически задеплоено

**Файлы конфигурации:**
- `nixpacks.toml` - конфигурация сборки
- `railway.json` - настройки Railway

---

### Render

1. Создайте аккаунт на https://render.com
2. Создайте новый Web Service
3. Подключите GitHub репозиторий
4. Render автоматически использует `render.yaml`
5. Установите:
   - **Build Command:** `npm ci && npm run build`
   - **Start Command:** `npx serve -s dist -l $PORT`

**Файл конфигурации:**
- `render.yaml` - конфигурация Render

---

### Vercel

1. Создайте аккаунт на https://vercel.com
2. Установите Vercel CLI:
   ```bash
   npm install -g vercel
   ```
3. В корне проекта выполните:
   ```bash
   vercel
   ```
4. Следуйте инструкциям

**Или через веб-интерфейс:**
- Подключите GitHub репозиторий
- Vercel автоматически определит Vite проект

---

### Netlify

1. Создайте аккаунт на https://netlify.com
2. Создайте файл `netlify.toml`:
   ```toml
   [build]
     command = "npm run build"
     publish = "dist"
   
   [[redirects]]
     from = "/*"
     to = "/index.html"
     status = 200
   ```
3. Подключите GitHub репозиторий
4. Netlify автоматически задеплоит

---

## Структура nixpacks.toml

```toml
[phases.setup]
nixPkgs = ['nodejs-18_x', 'npm-9_x']

[phases.install]
cmds = ['npm ci']

[phases.build]
cmds = ['npm run build']

[start]
cmd = 'npx serve -s dist -l $PORT'

[variables]
NODE_ENV = 'production'
```

**Что делает каждая секция:**
- `setup` - устанавливает Node.js и npm
- `install` - устанавливает зависимости (`npm ci` быстрее чем `npm install`)
- `build` - собирает приложение (`npm run build`)
- `start` - запускает сервер для раздачи статических файлов
- `variables` - переменные окружения

---

## Проверка после деплоя

После деплоя проверьте:

1. ✅ Приложение открывается по URL
2. ✅ Service Worker зарегистрирован (DevTools → Application → Service Workers)
3. ✅ Manifest доступен (DevTools → Application → Manifest)
4. ✅ PWA можно установить на телефон
5. ✅ Приложение работает офлайн

---

## Переменные окружения

Обычно не требуются, но если нужно:

- `NODE_ENV=production` - устанавливается автоматически
- `PORT` - устанавливается платформой автоматически

---

## Обновление приложения

После каждого push в main/master ветку:
- Railway: автоматический деплой
- Render: автоматический деплой
- Vercel: автоматический деплой
- Netlify: автоматический деплой

---

## Troubleshooting

**Ошибка сборки:**
- Проверьте, что все зависимости в `package.json`
- Убедитесь, что `npm run build` работает локально

**Приложение не открывается:**
- Проверьте, что `dist` папка создается после сборки
- Убедитесь, что start команда правильная

**PWA не работает:**
- Убедитесь, что используется HTTPS (все платформы предоставляют)
- Проверьте, что manifest.json доступен
- Проверьте Service Worker в DevTools


