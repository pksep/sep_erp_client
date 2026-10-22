# Проверка dev-переключателей

```powershell
postman simulation run postman/simulations/development-services.sim.yaml --port 4919 --output ndjson --no-history
```

В другом терминале:

```powershell
$env:DEV_SERVICES_SIM_URL = 'http://127.0.0.1:4919'
bun test scripts/development-services.test.ts
```

Проверка исполняет настоящую HTTP-обёртку Board API через `fetch`. В логе
симуляции должен быть один успешный `GET /projects`; выключенные сервисы
не должны создавать запросы. Без `DEV_SERVICES_SIM_URL` сетевой тест пропускается.

Mock моделирует только пустой список проектов по контракту
`board_server/src/modules/projects/projects.controller.ts` (`GET /projects`,
`200`, массив проектов). Остальные пути возвращают `501`.
Проверка не охватывает авторизацию или полный backend. Поиск опубликованного
mock не выполнялся: локальный Postman CLI не авторизован. Публикация не нужна.
