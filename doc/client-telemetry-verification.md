# Проверка клиентской телеметрии ERP

## Подготовка

1. Запустите ERP backend с действующей сессией пользователя. Убедитесь, что `CLIENT_TELEMETRY_ENABLED` не равен `false`. После изменения этой переменной перезапустите сервер.
2. Для локального Vite установите `VITE_OTEL_LOGS_ENABLED=true` и адрес ERP backend в `VITE_PATH_TO_SERVER` (например, `http://localhost:5000`), затем перезапустите Vite. Телеметрия использует тот же ERP-адрес, что и обычные API-запросы клиента.
3. В deployed окружении проверьте конфигурацию адреса ERP API: при `VITE_IS_SERVER=true` запросы `/api` должны маршрутизироваться к ERP backend так же, как остальные API-запросы. Войдите в ERP.

## Автоматическая отправка клиентом

1. Откройте DevTools → Network, включите Preserve log и фильтр `telemetry/events`.
2. Перезагрузите страницу с действующей ERP-сессией. Через примерно 3 секунды появится `POST` на адрес ERP backend с путём `/api/telemetry/events` и статусом `200`. Сверьте Request URL с origin обычных ERP API-запросов.
3. В Request Payload проверьте `events` с `name: "app.started"`, `level: "info"`, `message: "Application started"`. В запросе нет `user_id`, Authorization, headers API-запросов, тел запросов/ответов, токенов, Loki URL или credentials. ERP-сессионные cookies браузер прикладывает сам.

`200` с JSON `{ "events": [{ "notRussia": null }] }` подтверждает приём batch backend, но не доставку в Loki. В каждом объекте ответа есть только серверное поле `notRussia`: `true` для IP вне России, `false` для российского IP, `null` при неизвестной стране. Полные очищенные события с `notRussia` остаются в серверных логах. Если вместо `200` пришёл `401`, проверьте вход в ERP; при `429` exporter прекращает отправку на время из `Retry-After`. Если запрос не появился, проверьте `VITE_OTEL_LOGS_ENABLED` и адрес ERP API в Network.

При `notRussia: true` в ответе успешной отправки или `vpnUsed: true` в принятом сервером событии `client.vpn_assessment` в `MainLayout` появляется предупреждение «Нестабильное соединение». После закрытия оно не открывается повторно на этой странице, даже если сервер вновь вернул `true` или поступило новое событие с `vpnUsed: true`. Обновление страницы или новая вкладка сбрасывают это состояние; `sessionStorage` и `localStorage` для предупреждения не используются.

## Данные окружения в событиях

Каждое автоматическое событие дополняется доступными полями `screenWidth`, `screenHeight` (CSS-пиксели экрана), `browser` и `browserVersion` (основная версия), `os`, `online`, `connectionType`, `timeZone` и `jsHeapUsageRatio`. `online` — только сигнал браузера о сетевом подключении, он не доказывает доступность ERP или интернета. `connectionType` — приблизительный класс скорости сети и доступен не во всех браузерах. `jsHeapUsageRatio` — доля использованного лимита памяти JavaScript, доступна преимущественно в Chromium; это не загрузка CPU или всей памяти устройства. Отсутствующие показатели не отправляются.

`timeZone` — приблизительный регион по часовому поясу. После входа клиент запрашивает геопозицию. При разрешении событие `client.vpn_assessment` содержит `geoStatus: "granted"`, координаты `latitude`/`longitude`, определённый по ним `geoTimeZone` и результат сравнения часовых поясов `vpnUsed`. При отказе координаты не отправляются, а статус и `vpnUsed: false` записываются в лог. Сервер сам добавляет к записи IP соединения в `ip_address` и результат GeoIP в `notRussia`; клиент не отправляет IP в теле запроса. Полный User-Agent, точная версия ОС и другие идентификаторы устройства не отправляются. Дата и время записи добавляются сервером в поле `time` JSON-строки stdout.

Откройте DevTools → Network → `telemetry/events` → Request Payload и найдите, например, `screenWidth`, `browser`, `os`, `online`, `timeZone`. Затем проверьте ту же запись в stdout ERP по её `requestId` или имени события. Для Docker замените `kubectl logs` на `docker logs`:

```sh
kubectl logs <ERP-pod> --since=10m | jq -R 'fromjson? | select(.log_type == "client_telemetry" and .name == "app.started") | {time, screenWidth, screenHeight, browser, browserVersion, os, online, connectionType, timeZone, jsHeapUsageRatio}'
```

## Критический уровень `fatal`

Клиент создаёт `app.bootstrap_failed` с `level: "fatal"`, только когда не может завершить начальный запуск: регистрация плагина или монтирование корневого Vue-приложения бросает исключение, корневой компонент ошибается в фазе инициализации или первого рендера либо `mount('#app')` не находит корневой элемент. В таком случае `app.started` не создаётся. Событие отправляется немедленно через SDK, если уже есть действующая ERP-сессия и доступен backend. Оно содержит только статическое сообщение `Application bootstrap failed` и шаблон маршрута; текст исключения и stack исключены.

Ошибки отдельных компонентов после запуска, API и WebSocket остаются на уровне `error`. Временная недоступность ERP не считается `fatal`: клиент может показать экран восстановления. Ошибки загрузки JS-файлов до выполнения `main.ts` этой телеметрией не охватываются, а без ERP-сессии сервер не примет событие.

## Время ответа HTTP-сервисов

Каждый запрос через `ServerApi`, Board API, Calendar API, API базы знаний, сервис уведомлений или Chat API, получивший ответ со статусом ниже 400, создаёт событие `http.client.response` уровня `info`. Поле `duration` содержит миллисекунды от вызова `fetch` до получения заголовков ответа, до разбора тела. Вместе с ним отправляются безопасный `route`, `method`, `status` и, если есть, `requestId`. Для ERP API `route` остаётся обобщённым шаблоном ресурса; для остальных сервисов используются фиксированные значения `/board-api`, `/calendar-api`, `/knowledge-base-api`, `/notification-api`, `/chat-api`, без URL и параметров запроса. Для проверки откройте соответствующий раздел ERP и найдите в Network batch `/api/telemetry/events`; в нём должен появиться `http.client.response` с числовым `duration`. Сетевые сбои без HTTP-ответа создают `http.client.error`, кроме отменённых запросов. Повторяющиеся события ограничены клиентским лимитом телеметрии, поэтому в одном batch могут быть не все запросы.

При ответе со статусом 4xx или 5xx клиент создаёт только `http.client.error` уровня `error` с точным числовым `status`; событие `http.client.response` для такого ответа не отправляется. Код берётся из HTTP-ответа, даже если Reqi затем выбросит исключение без статуса. В событии есть безопасные `method`, `route`, `duration` и, если доступен, `requestId`; тело ответа, headers и текст исключения не отправляются. Для чтения таких записей в stdout ERP:

```sh
kubectl logs <ERP-pod> --since=10m | jq -R 'fromjson? | select(.log_type == "client_telemetry" and .name == "http.client.error" and (.status >= 400 and .status <= 599)) | {level, method, route, status, duration, requestId}'
```

В Grafana Explore используйте labels ERP backend:

```logql
{<labels ERP backend>} | json | log_type="client_telemetry" | name="http.client.error" | status >= 400
```

## Доля неуспешных HTTP-запросов

После первого завершённого запроса `ServerApi`, Board API, Calendar API, базы знаний, сервиса уведомлений или Chat API начинается общее окно 60 секунд. По его окончании клиент отправляет один `http.client.failure_rate` уровня `info` с полями `totalRequests`, `failedRequests`, `failureRate` и `windowMs: 60000`. `failureRate` — доля от 0 до 1, например `0.25` означает 25 %. Неуспешными считаются HTTP-ответы со статусом от 400 до 599 и сетевые сбои без ответа. Каждый повторный сетевой запрос Board после ответа 401 считается отдельно. Отменённые и локально запрещённые до отправки запросы не входят в расчёт. Разбор тела ответа не создаёт вторую запись о запросе; запросы самого exporter тоже не учитываются. Пустые окна не отправляются.

Для проверки откройте страницу с данными и подождите примерно минуту после её запросов. В DevTools → Network найдите `POST /api/telemetry/events` с событием `http.client.failure_rate`. Сравните поля агрегата с запросами перечисленных сервисов за окно. Для записи в stdout ERP:

```sh
kubectl logs <ERP-pod> --since=10m | jq -R 'fromjson? | select(.log_type == "client_telemetry" and .name == "http.client.failure_rate") | {totalRequests, failedRequests, failureRate, windowMs}'
```

Для Loki используйте существующие labels ERP backend в Grafana Explore:

```logql
{<labels ERP backend>} | json | log_type="client_telemetry" | client_service="sep-erp-client" | name="http.client.failure_rate"
```

Числа берутся из перечисленных HTTP-клиентов браузера, поэтому отражают текущую вкладку и окно, а не все запросы пользователей ERP или загрузку других ресурсов. Разверните сервер с расширенным контрактом телеметрии до клиента: прежняя версия сервера отбросит новые числовые поля.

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
console.log({ status: response.status, body: await response.json(), telemetryCheckId });
```

Ожидается `status: 200`. Скопируйте `telemetryCheckId` и прочитайте JSON-строку из stdout ERP, например:

```sh
kubectl logs <ERP-pod> --since=10m | jq -R --arg id '<telemetryCheckId>' 'fromjson? | select(.log_type == "client_telemetry" and .requestId == $id)'
```

Для Docker вместо `kubectl logs` используйте `docker logs <ERP-container>`. Найдите запись с тем же `requestId`; у неё должны быть `client_service: "sep-erp-client"`, `level: "info"` и `user_id`, полученный из серверной сессии. В stdout также должна быть запись `app.started` от автоматического exporter.

Если Alloy уже пересылает stdout в Loki, откройте Grafana Explore, выберите существующий stream ERP backend и выполните LogQL, подставив его labels и скопированный ID:

```logql
{<labels ERP backend>} | json | log_type="client_telemetry" | client_service="sep-erp-client" | requestId="<telemetryCheckId>"
```

Запись в stdout при отсутствии результата в Loki означает, что отправка клиентом и приём backend работают; затем следует проверить конфигурацию Alloy и задержку доставки. При `CLIENT_TELEMETRY_ENABLED=false` корректный запрос всё равно получает `200`, но записей `client_telemetry` в stdout и Loki не будет.
