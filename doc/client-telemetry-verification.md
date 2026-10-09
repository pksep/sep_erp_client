# Проверка клиентской телеметрии ERP

## Подготовка

1. Запустите ERP backend с действующей сессией пользователя. Убедитесь, что `CLIENT_TELEMETRY_ENABLED` не равен `false`. После изменения этой переменной перезапустите сервер.
2. Для локального Vite установите `VITE_OTEL_LOGS_ENABLED=true` и адрес ERP backend в `VITE_PATH_TO_SERVER` (например, `http://localhost:5000`), затем перезапустите Vite. Телеметрия использует тот же ERP-адрес, что и обычные API-запросы клиента.
3. В deployed окружении проверьте конфигурацию адреса ERP API: при `VITE_IS_SERVER=true` запросы `/api` должны маршрутизироваться к ERP backend так же, как остальные API-запросы. Войдите в ERP.

## Автоматическая отправка клиентом

1. Откройте DevTools → Network, включите Preserve log и фильтр `telemetry/events`.
2. Перезагрузите страницу с действующей ERP-сессией. Через примерно 3 секунды появится `POST` на адрес ERP backend с путём `/api/telemetry/events` и статусом `204`. Сверьте Request URL с origin обычных ERP API-запросов.
3. В Request Payload проверьте `events` с `name: "app.started"`, `level: "info"`, `message: "Application started"`. В запросе нет `user_id`, Authorization, headers API-запросов, тел запросов/ответов, токенов, Loki URL или credentials. ERP-сессионные cookies браузер прикладывает сам.

`204` подтверждает приём batch backend, но не доставку в Loki. Если вместо `204` пришёл `401`, проверьте вход в ERP; при `429` exporter прекращает отправку на время из `Retry-After`. Если запрос не появился, проверьте `VITE_OTEL_LOGS_ENABLED` и адрес ERP API в Network.

## Критический уровень `fatal`

Клиент создаёт `app.bootstrap_failed` с `level: "fatal"`, только когда не может завершить начальный запуск: регистрация плагина или монтирование корневого Vue-приложения бросает исключение, корневой компонент ошибается в фазе инициализации или первого рендера либо `mount('#app')` не находит корневой элемент. В таком случае `app.started` не создаётся. Событие отправляется немедленно через SDK, если уже есть действующая ERP-сессия и доступен backend. Оно содержит только статическое сообщение `Application bootstrap failed` и шаблон маршрута; текст исключения и stack исключены.

Ошибки отдельных компонентов после запуска, API и WebSocket остаются на уровне `error`. Временная недоступность ERP не считается `fatal`: клиент может показать экран восстановления. Ошибки загрузки JS-файлов до выполнения `main.ts` этой телеметрией не охватываются, а без ERP-сессии сервер не примет событие.

## Проверка чтения записи

После входа скопируйте Request URL автоматического telemetry-запроса из Network. На той же вкладке выполните в консоли DevTools, подставив этот URL:

```js
const telemetryCheckId = crypto.randomUUID();
const telemetryUrl = '<Request URL из Network>';
const response = await fetch(telemetryUrl, {
  method: 'POST',
  credentials: 'include',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify({
    events: [{
      name: 'manual.telemetry_check',
      level: 'info',
      message: 'Telemetry check',
      requestId: telemetryCheckId
    }]
  })
});
console.log({ status: response.status, telemetryCheckId });
```

Ожидается `status: 204`. Скопируйте `telemetryCheckId` и прочитайте JSON-строку из stdout ERP, например:

```sh
kubectl logs <ERP-pod> --since=10m | jq -R --arg id '<telemetryCheckId>' 'fromjson? | select(.log_type == "client_telemetry" and .requestId == $id)'
```

Для Docker вместо `kubectl logs` используйте `docker logs <ERP-container>`. Найдите запись с тем же `requestId`; у неё должны быть `client_service: "sep-erp-client"`, `level: "info"` и `user_id`, полученный из серверной сессии. В stdout также должна быть запись `app.started` от автоматического exporter.

Если Alloy уже пересылает stdout в Loki, откройте Grafana Explore, выберите существующий stream ERP backend и выполните LogQL, подставив его labels и скопированный ID:

```logql
{<labels ERP backend>} | json | log_type="client_telemetry" | client_service="sep-erp-client" | requestId="<telemetryCheckId>"
```

Запись в stdout при отсутствии результата в Loki означает, что отправка клиентом и приём backend работают; затем следует проверить конфигурацию Alloy и задержку доставки. При `CLIENT_TELEMETRY_ENABLED=false` корректный запрос всё равно получает `204`, но записей `client_telemetry` в stdout и Loki не будет.
