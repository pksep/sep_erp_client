## License

This project is licensed under the terms of the [SEP_ERP_CLIENT License](./LICENSE_EN.txt).

## Project setup

Используйте Bun `1.3.13`, указанный в `packageManager`, Dockerfile и CI.
Проверьте установленную версию перед установкой зависимостей:

```powershell
bun --version
bun install --frozen-lockfile --ignore-scripts
```

Флаг `--ignore-scripts` совпадает с установкой в Docker и CI: для сборки
клиента установочные скрипты зависимостей не нужны. На Windows он также
исключает ошибку `Subshells with redirections are currently not supported`
в скрипте `ttf2woff2`, транзитивной зависимости `@iconscout/unicons`.
Если нужен запуск Cypress, отдельно установите его браузерный бинарник
командой `bunx cypress install`.

### Compiles and hot-reloads for development

```
bun run start:dev
```

Чтобы работать без внешних сервисов, добавьте в `.env.development.local`:

```dotenv
VITE_DEV_EXTERNAL_SERVICES_ENABLED=false
```

Перезапустите Vite. Клиент перестанет обращаться к уведомлениям, доскам
(включая фоновую активность меню), MinIO/CDN, календарю и базе знаний.
Изображения заменяются существующими заглушками; локальные `blob:`/`data:`
превью остаются доступны. Запись в отключённые сервисы не считается успешной.
Основной ERP API и проверка сессии продолжают работать.

Для выборочного отключения оставьте общий флаг `true` (или не задавайте)
и установите нужные флаги в `false`:

```dotenv
VITE_NOTIFICATION_SERVICE_ENABLED=false
VITE_BOARD_SERVICE_ENABLED=false
VITE_FILE_SERVICE_ENABLED=false
VITE_CALENDAR_SERVICE_ENABLED=false
VITE_KNOWLEDGE_BASE_SERVICE_ENABLED=false
```

Общий `false` отключает все перечисленные сервисы, даже если отдельный флаг
равен `true`. Новые переключатели действуют только в dev. Существующий
`VITE_NOTIFICATION_SERVICE_ENABLED` сохраняет своё действие и в production.
Без настроек поведение остаётся прежним.

### Compiles and minifies for production

```
bun run build
```

### Lints and fixes files

```
bun run lint
```

Используйте Bun `1.3.13`, как в `packageManager` и Dockerfile. Для чистой
сборки нужны `package.json`, `bun.lock` и каталог `patches`: Bun применяет
патчи зависимостей и с флагом `--ignore-scripts`.
Контракты модели производства и превью оборудования входят в опубликованный
`@pksep/zod-shared@0.0.591`. Временный патч этой библиотеки больше не нужен.

# Code Styles

- Табы = 2 пробела
- css стили пишутся без отступов от ктрая
- Основные страницы в папке **views**
- Компоненты(и страницы которые относятся к странице в **views**) в одноименных папках в папке **components**
- Папка **components** содержит другие компоненты которые часто используются в приложении, например модальные окна, они находятся в корне папки **components**.
- Поочередность наименование методов vue в компонентах
  - props
  - data()
  - watch
  - computed | components - между ними любая очередность
  - любые другие
  - methods
  - mounted
- структура файла в компонентах ВСЕГДА:
  export default () => ({
  port: process.env.PORT || 4527,
  node_env: process.env.NODE_ENV || 'development',
  http: {
  log: {
  host: process.env.HTTP_LOG_HOST || undefined,
  port: process.env.HTTP_LOG_HOST || 4527,
  path: process.env.HTTP_LOG_PATH || undefined
  },
  timeout: process.env.HTTP_TIMEOUT || 60000
  }
  });
  _ html
  _ script \* css
  > Docker используется для запуска в тестовом режиме на проде
  > Проект билдится с помощью make файла и загружается в директорию `/var/www/html` автоматически

## Code Style Git

Правило работы с задачами:
Новая задача в youtrack = новая ветка в репрозитории
ветка должна называться по номеру задачи.

Правило написания коммита: #НазваниеПроекта-НомерЗадачи здесь описываем что мы делали в коде, понятным языком
Например:

```
#SEP-1124 Добавил модальное окно в раздел пользователей
```

Коммит должен относиться к конкретной задаче и выполнять конкретное действие необходимое для выполнения задачи.
Язык написания коммита желательно использовать Английский, но можно Русский

## Docker 

Для запуска проекта в docker необходимо выполнить команду:

```
docker build --progress=plain -t erp_client .
docker run -p 8080:80 erp_client
```

