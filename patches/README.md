# Патчи зависимостей

## @pksep/zod-shared@0.0.585

Клиент импортирует `@pksep/zod-shared/dist/production-model` и
`@pksep/zod-shared/dist/equipment/schemas/equipment-preview.schema`.
В опубликованных версиях `0.0.585`, `0.0.586` и `0.0.587` этих модулей нет,
поэтому установка может завершиться успешно, а `bun run build` падает.

`@pksep%2Fzod-shared@0.0.585.patch` добавляет только JavaScript и декларации
типов этих двух модулей. Остальные файлы опубликованного пакета не меняются.
Патч зарегистрирован в `package.json` и `bun.lock` и применяется Bun при
`bun install --frozen-lockfile --ignore-scripts`, включая Docker-сборку.

Источник — канонические контракты `sep_erp_server/packages/zod-shared/src`:

- `production-model/index.ts`;
- `equipment/schemas/equipment-preview.schema.ts`.

Ревизия источника: `7ab11ff776f1a860e66914648433b516bea0dbec`.
Файлы получены после `bun run build:lib` в серверном репозитории.
Модуль модели производства размещён как `dist/production-model.js` и
`dist/production-model.d.ts`: Bun-патч не создаёт новый каталог.
Его относительный импорт схемы оборудования скорректирован с
`../equipment/` на `./equipment/`. Публичный путь импорта и логика контрактов
сохранены; схемы, размеры поля, ограничения размещения и ревизии не менялись.

Удаляйте патч и обе регистрации только вместе с обновлением зависимости
на опубликованную версию, содержащую эти контракты. Перед удалением проверьте
чистую установку, production-сборку и существующие тесты:

```bash
bun install --frozen-lockfile --ignore-scripts
bun run build
node --test scripts/production-model-scene.test.js scripts/production-model-auto-placement.test.js scripts/equipment-machine-visuals.test.js
```
