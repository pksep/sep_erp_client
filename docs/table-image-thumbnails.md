# Миниатюры в таблицах ERP

Во всех перечисленных ниже таблицах готовая WebP-миниатюра используется вместо
оригинала. Если миниатюры нет, запрос метаданных завершился ошибкой или сама
миниатюра недоступна, показывается оригинал. Если недоступен и оригинал,
сохраняется стандартная заглушка.

## Как изменено поведение

Общий `TableImage` использует `TableImagePreview`. До выбора источника видна
стандартная заглушка; оригинал заранее не скачивается. Размеры, классы,
подписи, обработчики строк и структура таблиц сохранены. Скачивание,
открытие документов и Excel продолжают использовать исходные пути.

Когда сервер таблицы уже передал `thumbnailPath` (включая `null`), повторный поиск
не выполняется. Так работают три онлайн-табло. Для остальных таблиц общий
загрузчик объединяет уникальные пути в последовательные запросы по 100 файлов
к `POST /documents/thumbnails/paths`. Сервер переиспользует существующий поиск
`getDocumentThumbnailsByPaths`, не создавая новые миниатюры.

Кеш ограничен 1000 путями и сбрасывается при смене пользователя или сессии.
Готовые ссылки сохраняются на 5 минут, отсутствие миниатюры — на 30 секунд,
ошибка запроса — на 5 секунд. Сроки проверяются при следующем обращении;
фонового опроса нет. Локальные превью и внешние изображения читаются как прежде.
Доступ к новому маршруту требует действующую ERP-сессию, как чтение файлов S3.

## Файлы, изменённые напрямую

- [TableImage.vue](../src/UI/TableImage.vue) — общий компонент всех таблиц из списка.
- [TableImagePreview.vue](../src/UI/Files/TableImagePreview.vue) — превью без дополнительной DOM-обёртки, резервный переход на оригинал.
- [use-table-image-source.ts](../src/extensions/file/use-table-image-source.ts) — выбор источника, защита от устаревших ответов.
- [table-image-thumbnails.ts](../src/extensions/file/table-image-thumbnails.ts) — пакетная загрузка и кеш.
- [documents.ts](../src/api/documents.ts) — чтение путей миниатюр.
- [table-image.ts](../src/UI/interfaces/table-image.ts), [интерфейсы загрузчика](../src/extensions/file/interface/table-image.ts), [ответ API](../src/api/interface/document-thumbnails.ts) — типы.
- Три компонента онлайн-табло из списка ниже — передача оригинала и готовой миниатюры раздельными свойствами.
- [TableComplect.vue](../src/components/Sclad/Complect/TableComplect.vue) — замена прямого BaseImage на общее превью с сохранением разметки.
- [DocumentsController](../../sep_erp_server/src/modules/documents/documents.controller.ts), [DocumentsService](../../sep_erp_server/src/modules/documents/documents.service.ts) — пакетное чтение сохранённых ссылок.
- [DTO](../../sep_erp_server/src/modules/documents/dto/document-thumbnail-paths.dto.ts), [Zod-контракт](../../sep_erp_server/packages/zod-shared/src/document/schemas/document-thumbnail.schema.ts) — валидация: 1–100 непустых путей, максимум 2048 символов на путь.

## Все таблицы, получившие поддержку

31 компонент получает поведение через общий `TableImage`; `TableComplect` подключён
отдельно к тому же превью. В третьем столбце указаны строки использования изображения.

| Область | Компонент | Строки |
| --- | --- | --- |
| Сборка | [src/components/Assembly/ComplectationTableNew.vue](../src/components/Assembly/ComplectationTableNew.vue) | 187 |
| Сборка | [src/components/Assembly/TableOperation.vue](../src/components/Assembly/TableOperation.vue) | 385 |
| Комплектация изделия | [src/components/BaseProduct/ModalComplect.vue](../src/components/BaseProduct/ModalComplect.vue) | 343, 375, 683, 714 |
| Металлообработка | [src/components/Metalloworking/MetalloworkingTable.vue](../src/components/Metalloworking/MetalloworkingTable.vue) | 708 |
| Металлообработка | [src/components/Metalloworking/TableOperation.vue](../src/components/Metalloworking/TableOperation.vue) | 654 |
| Онлайн-табло | [src/components/OnlineBoard/OperationTable.vue](../src/components/OnlineBoard/OperationTable.vue) | 790 |
| Онлайн-табло | [src/components/OnlineBoard/OperationTableProduction.vue](../src/components/OnlineBoard/OperationTableProduction.vue) | 862 |
| Онлайн-табло | [src/components/OnlineBoard/OperationTableProductionMO.vue](../src/components/OnlineBoard/OperationTableProductionMO.vue) | 761 |
| Производственные задания и выполнение | [src/components/Production/ProductionTaskFamilyPositionTable.vue](../src/components/Production/ProductionTaskFamilyPositionTable.vue) | 228 |
| Производственные задания и выполнение | [src/components/Production/ProductionTaskPositionTable.vue](../src/components/Production/ProductionTaskPositionTable.vue) | 183 |
| Производственные задания и выполнение | [src/components/ProductionTask/ExecutiveContent.vue](../src/components/ProductionTask/ExecutiveContent.vue) | 1595 |
| Производственные задания и выполнение | [src/components/ProductionTask/ExecutiveEquipment.vue](../src/components/ProductionTask/ExecutiveEquipment.vue) | 1467 |
| Производственные задания и выполнение | [src/components/ProductionTask/ExecutiveTableNew.vue](../src/components/ProductionTask/ExecutiveTableNew.vue) | 1915 |
| Результаты работ | [src/components/ResultWork/ResultWorkTable.vue](../src/components/ResultWork/ResultWorkTable.vue) | 205 |
| Склад, комплектация, поступления | [src/components/Sclad/ComingToSclad/ComingProviderTable.vue](../src/components/Sclad/ComingToSclad/ComingProviderTable.vue) | 176 |
| Склад, комплектация, поступления | [src/components/Sclad/ComingToSclad/ComingTable.vue](../src/components/Sclad/ComingToSclad/ComingTable.vue) | 196 |
| Склад, комплектация, поступления | [src/components/Sclad/Complect/ModalAddWaybill.vue](../src/components/Sclad/Complect/ModalAddWaybill.vue) | 825, 1344 |
| Склад, комплектация, поступления | [src/components/Sclad/Complect/ModalsDeficit/DeficitObjectTable.vue](../src/components/Sclad/Complect/ModalsDeficit/DeficitObjectTable.vue) | 112 |
| Склад, комплектация, поступления | [src/components/Sclad/ComplectMetalloworking/ComplectMetalloworkingTable.vue](../src/components/Sclad/ComplectMetalloworking/ComplectMetalloworkingTable.vue) | 700 |
| Склад, комплектация, поступления | [src/components/Sclad/MetalloworkingSclad/MetalloworkingScladTable.vue](../src/components/Sclad/MetalloworkingSclad/MetalloworkingScladTable.vue) | 547 |
| Связанные заказы и ПЗ | [src/components/Sclad/ModalShipmentsToIzed.vue](../src/components/Sclad/ModalShipmentsToIzed.vue) | 30, 1623 |
| Склад, комплектация, поступления | [src/components/Sclad/OrderSuppliers/StockOrderSupplyTable.vue](../src/components/Sclad/OrderSuppliers/StockOrderSupplyTable.vue) | 200 |
| Связанные заказы и ПЗ | [src/components/modals/ModalShipmentToIzed/TableDemandOrder.vue](../src/components/modals/ModalShipmentToIzed/TableDemandOrder.vue) | 237 |
| Связанные заказы и ПЗ | [src/components/modals/ModalShipmentToIzed/TableShipmentOrderParent.vue](../src/components/modals/ModalShipmentToIzed/TableShipmentOrderParent.vue) | 240 |
| Связанные заказы и ПЗ | [src/components/modals/ModalShipmentToIzed/TableStockOrderParent.vue](../src/components/modals/ModalShipmentToIzed/TableStockOrderParent.vue) | 269 |
| Сборка | [src/views/Assembly/Assembly.vue](../src/views/Assembly/Assembly.vue) | 584 |
| Производственные задания и выполнение | [src/views/Production/ProductionTask/CreateProductionTask/CommonTable.vue](../src/views/Production/ProductionTask/CreateProductionTask/CommonTable.vue) | 632 |
| Производственные задания и выполнение | [src/views/Production/ProductionTask/ExecutorBoardTaskRows.vue](../src/views/Production/ProductionTask/ExecutorBoardTaskRows.vue) | 71 |
| Производственные задания и выполнение | [src/views/Production/ProductionTask/POTableByTypeOperation.vue](../src/views/Production/ProductionTask/POTableByTypeOperation.vue) | 104 |
| Склад, комплектация, поступления | [src/views/Sclad/AssemblySclad/AssemblySclad.vue](../src/views/Sclad/AssemblySclad/AssemblySclad.vue) | 790 |
| Склад, комплектация, поступления | [src/views/Sclad/Complect/ComplectKit/ComplectKit.vue](../src/views/Sclad/Complect/ComplectKit/ComplectKit.vue) | 433 |
| Склад, комплектация, поступления | [src/components/Sclad/Complect/TableComplect.vue](../src/components/Sclad/Complect/TableComplect.vue) | 505 |

## Проверки

- Клиент: пакетная загрузка, дедупликация, лимит 100 путей, кеш и его сроки,
  смена сессии и запоздавшие ответы, отсутствие миниатюры, ошибки запросов и
  изображений, локальные/внешние источники, другой бакет, сохранение класса и DOM.
- Сервер: параметры пакетного поиска, валидация размеров запроса,
  отсутствие миниатюры, обязательная сессия, прежние тесты онлайн-табло и комплектации.
- Регрессия файловых карточек: существующий набор `file-image-size.spec.ts`.

Результат: 64 теста клиента и 70 тестов сервера прошли. ESLint изменённых
клиентских файлов, Prettier, проверки типов `tsconfig.typing.json` клиента и
сервера, сборка `zod-shared` и `git diff --check` прошли.

Полная проверка клиента (`vue-tsc --noEmit -p tsconfig.json`) не проходит:
277 диагностик в существующих участках проекта, например `UI/FileLoader.vue`,
API сборки и задач, настройки пользователей. В новом загрузчике, превью,
выборе источника и новом методе API диагностик нет. В существующих методах
`api/documents.ts` остаются ошибки сужения типов ответов, не затронутые этой правкой.
