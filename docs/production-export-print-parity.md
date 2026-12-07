# Совпадение производственных таблиц, печати и Excel

Основание: замечания к dev.pksep.ru от 04.12.2026 и приложенные PDF/XLSX
производственного пути ПЗ 1030. Исправления относятся к чтению, расчёту итогов,
экспорту и печати. Изменений данных заданий, прав, статусов, очередей и транзакций нет.

## Исследованное поведение и решение

| Сценарий | Причина расхождения | Изменение |
| --- | --- | --- |
| Производственный путь выбранного ПЗ | При отсутствии количества доли Excel использовал ноль | Количество доли имеет приоритет, включая ноль; затем используется количество выбранного ПЗ из `ProductionTaskService.productionTaskByEntity`, как на экране |
| Дельта времени исполнителя | В XLSX записывались исходные минуты | Используется существующий `formatDurationMinutes`: 3766 → `62:46`, −3014 → `-50:14` |
| Выбор просрочек ПЗ | В общем контракте были описаны не все экранные поля | Все три просрочки доступны через общие определения колонок и публичные Zod-схемы |
| Итог результатов работы | Экспорт записывал только отметки | Используется общий `appendExcelTotals` и агрегат `MarkService.getResultWorking` по всему отбору, полученный на первой странице |
| Печать итогов ПЗ и онлайн-табло | Итоги исключались через `no-print` и `ignoreElements` | Итоги включены; существующая фильтрация физических столбцов корректирует объединённые ячейки в печатной копии |
| Остаток онлайн-табло | Агрегат дополнительно ограничивал количество полем ПЗ, округлял каждую операцию вверх и вычислялся до отбора дат общего табло | Общее табло суммирует те же остатки операций, что строки, после отбора дат и до пагинации; табло по ПЗ суммирует готовые значения времени строк |

Переиспользованы существующие обработчики отчётов, поток записи ExcelJS,
публичные схемы `@pksep/zod-shared`, получение количества ПЗ и утилиты печати.
Фильтры и порядок строк сохранены. Для результатов работы исходный счётчик
отметок отделён от добавленного итога, чтобы сохранить пагинацию. Состояние
агрегата принадлежит отдельному экспорту. Режим заказов склада сохраняет прежний
источник количества; выбор столбцов действует и на итоговые ячейки.

## Изменённые файлы

Пути клиента относительно `sep_erp_client`:

- `src/components/ProductionTask/ExecutiveEquipment.vue`
- `src/components/ProductionTask/ExecutiveContent.vue`
- `src/components/ProductionTask/ExecutiveTableNew.vue`
- `src/components/OnlineBoard/OperationTable.vue`
- `src/components/OnlineBoard/OperationTableProduction.vue`
- `src/components/OnlineBoard/OperationTableProductionMO.vue`
- `src/views/OnlineBoard/OnlineBoard.vue`
- `src/views/OnlineBoard/OnlineBoardProduction.vue`
- `src/views/OnlineBoard/OnlineBoardProductionMO.vue`
- `src/utils/print/html-table-columns.ts`
- `src/utils/print/print-html-safely.ts`
- `crm-test/production-print-totals.spec.ts`
- `package.json`, `bun.lock` — точная версия общего контракта из npm.
- Этот отчёт.

Пути сервера относительно `sep_erp_server`:

- `packages/zod-shared/src/excel-export/production-page-excel-export.ts`
- `packages/zod-shared/src/excel-export/production-task-excel-export.ts`
- `packages/zod-shared/src/excel-export/interfaces/operation-path.ts`
- `packages/zod-shared/package.json`, `bun.lock` — версия общего пакета.
- `src/modules/excel-export/reports/operation-path-excel-export.handler.ts`
- `src/modules/excel-export/reports/production-task-excel-export.handler.ts`
- `src/modules/excel-export/reports/result-work-excel-export.handler.ts`
- `src/modules/production-tasks/online-board/online-board.service.ts`
- `src/modules/excel-export/tests/readiness-parity.spec.ts`
- `src/modules/excel-export/tests/production-output-parity.spec.ts`
- `src/modules/production-tasks/tests/online-board-total-time.spec.ts`

Внешний вид экранных таблиц и управление заданиями сохранены. Изменяются
доступность просрочек в выборе Excel, экспортируемые значения и итоги,
печатные итоговые строки и агрегат времени онлайн-табло.

## Проверки

- Сервер: 11 наборов, 61 тест. Реальные XLSX проверяются после записи и
  повторного чтения ExcelJS: выбранное ПЗ, приоритет количества доли, нулевая
  доля, положительная/отрицательная дельта, три просрочки, итоги на одной и
  нескольких страницах, общее табло и табло по ПЗ, итог по датам до пагинации.
- Клиент: 17 тестов. Проверены три просрочки через установленный из npm
  `@pksep/zod-shared@0.0.603`, запоминание выбора столбцов и реальные шаблоны
  итогов шести компонентов с полным/частичным выбором; исходная таблица не изменяется.
- `@pksep/zod-shared@0.0.603` собран, опубликован и подключён из npm по точной
  версии. Сборка клиента, ESLint изменённых клиентских файлов и `git diff --check`
  прошли.
- Chrome: 12 локальных PDF по шести шаблонам, полный/частичный выбор;
  наличие итогов и выбранных значений проверено через `pdftotext`.
- Проверка типов сравнена с HEAD: новых диагностик нет. Клиент: 256 ошибок
  вместо исходных 257; сервер: те же 115. Общие проверки типов пока не проходят
  из-за существующих ошибок проекта.
- Старый `scripts/print-selection.test.mjs`: 66 успешных и 4 исходных падения;
  те же падения воспроизведены на HEAD (тестовый `formatDurationLabel` и
  проверка списка колонок `ModalShComlit`).

Проверки PDF выполнялись на локальных данных с настоящими шаблонами и кодом
печати. Повторный сценарий с данными dev.pksep.ru после развёртывания не выполнялся.
