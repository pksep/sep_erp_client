import { TourStep } from '@/stores/onboarding';

/**
 * @title Список заказов
 * @type Modal
 */
export const modalShipmentsToIzedTour: TourStep[] = [
    // ============ ИНФОРМАЦИЯ О ПОЗИЦИИ ============

    // 1. Наименование
    {
        attachTo: { element: '[data-testid="ModalShipmentsToIzed-Type-Name"]' },
        content: {
            title: 'Для Детали',
            description: 'Наименование детали (или сборочной единицы / изделия), для которой открыт список заказов. Рядом кнопка копирования — нажмите, чтобы скопировать наименование в буфер обмена.'
        }
    },
    // 2. Обозначение
    {
        attachTo: { element: '[data-testid="ModalShipmentsToIzed-Info-Designation"]' },
        content: {
            title: 'Обозначение',
            description: 'Конструкторское обозначение позиции (например, 111.01-02.01.01). Используется для однозначной идентификации в документации и системе.'
        }
    },
    // 3. Потребность по заказам склада
    {
        attachTo: { element: '[data-testid="ModalShipmentsToIzed-Info-Demand"]' },
        content: {
            title: 'Потребность по заказам склада',
            description: 'Общее количество данной позиции, необходимое для выполнения всех заказов на склад. Значение кликабельно — нажмите, чтобы увидеть детализацию потребности.'
        }
    },
    // 4. Количество на складе
    {
        attachTo: { element: '[data-testid="ModalShipmentsToIzed-Info-QuantityInStock"]' },
        content: {
            title: 'Количество на складе',
            description: 'Текущий остаток данной позиции на складе. Показывает общее количество, включая зарезервированные позиции.'
        }
    },
    // 5. В наборах
    {
        attachTo: { element: '[data-testid="ModalShipmentsToIzed-Info-QuantityInKit"]' },
        content: {
            title: 'В наборах',
            description: 'Количество единиц, которые уже включены в скомплектованные наборы. Эти позиции зарезервированы и не могут быть использованы для других заказов.'
        }
    },
    // 6. Свободное кол-во
    {
        attachTo: { element: '[data-testid="ModalShipmentsToIzed-Info-FreeQuantity"]' },
        content: {
            title: 'Свободное кол-во',
            description: 'Фактически доступное количество на складе = «Количество на складе» минус «В наборах». Если значение 0 или отрицательное — свободного остатка нет.'
        }
    },

    // ============ ЗАКАЗЫ ПОКУПАТЕЛЕЙ ============

    // 7. Заголовок секции
    {
        attachTo: { element: '[data-testid="ModalShipmentsToIzed-Title-Block"]' },
        content: {
            title: 'Заказы покупателей',
            description: 'Раздел содержит все заказы от внешних покупателей, в которых фигурирует данная позиция. Кликните по строке любого заказа, чтобы открыть его карточку.'
        }
    },
    // 8. Столбец «№ Заказа» (покупатели)
    {
        attachTo: { element: '[data-testid="ModalShipmentsToIzed-Thead-Order"]' },
        content: {
            title: '№ Заказа',
            description: 'Номер заказа покупателя. Формат: «№ ГГ-НННН /Р от ДД.ММ.ГГГГ», где ГГ — год, НННН — порядковый номер, Р — ревизия. Например: «№ 26-4397 /0 от 22.01.2026».'
        }
    },
    // 9. Столбец «Дата заказа»
    {
        attachTo: { element: '[data-testid="ModalShipmentsToIzed-Thead-DateOrder"]' },
        content: {
            title: 'Дата заказа',
            description: 'Дата оформления заказа покупателем. Определяет хронологию и приоритетность обработки.'
        }
    },
    // 10. Столбец «Дата по срочности»
    {
        attachTo: { element: '[data-testid="ModalShipmentsToIzed-Thead-DateByShipments"]' },
        content: {
            title: 'Дата по срочности',
            description: 'Крайний срок, к которому необходимо завершить заказ. Заказы с более ранней датой срочности имеют более высокий приоритет.'
        }
    },
    // 11. Столбец «Дата плановой отгрузки»
    {
        attachTo: { element: '[data-testid="ModalShipmentsToIzed-Thead-DatePlanShipping"]' },
        content: {
            title: 'Дата плановой отгрузки',
            description: 'Запланированная дата отправки готовой продукции покупателю. Учитывается при планировании производства и логистики.'
        }
    },
    // 12. Столбец «Кол-во изделий на заказ»
    {
        attachTo: { element: '[data-testid="ModalShipmentsToIzed-Thead-ColvoOrder"]' },
        content: {
            title: 'Кол-во изделий на заказ',
            description: 'Сколько единиц данной позиции необходимо для конкретного заказа покупателя.'
        }
    },
    // 13. Столбец «Дефицит на заказ»
    {
        attachTo: { element: '[data-testid="ModalShipmentsToIzed-Thead-DeficitOrder"]' },
        content: {
            title: 'Дефицит на заказ',
            description: 'Разница между необходимым и доступным количеством. 0 — дефицита нет. Отрицательное значение (красным) — столько единиц не хватает для выполнения заказа.'
        }
    },
    // 14. Итого по заказам покупателей
    {
        attachTo: { element: '[data-testid="ModalShipmentsToIzed-TotalLabel"]' },
        content: {
            title: 'Всего',
            description: 'Суммарное количество позиции по всем заказам покупателей.'
        }
    },

    // ============ ЗАКАЗЫ СКЛАДА ============

    // 15. Секция «Заказы склада»
    {
        attachTo: { element: '[data-testid="ModalShipmentsToIzed-TitleSclad-Orders"]' },
        content: {
            title: 'Заказы склада',
            description: 'Внутренние заказы на производство или закупку. Создаются для пополнения складского запаса данной позицией. Кликните по строке, чтобы открыть карточку заказа.'
        }
    },
    // 16. Столбец «№ Заказа» (склад)
    {
        attachTo: { element: '[data-testid="ModalShipmentsToIzed-TheadSclad-Number"]' },
        content: {
            title: '№ Заказа',
            description: 'Номер внутреннего заказа на склад. Формат: «ГГ-НННН» (например, «26-7676»).'
        }
    },
    // 17. Столбец «Дата заказа» (склад)
    {
        attachTo: { element: '[data-testid="ModalShipmentsToIzed-TheadSclad-Date"]' },
        content: {
            title: 'Дата заказа',
            description: 'Дата создания заказа на склад.'
        }
    },
    // 18. Столбец «Кол-во изделий на заказ» (склад)
    {
        attachTo: { element: '[data-testid="ModalShipmentsToIzed-TheadSclad-Colvo"]' },
        content: {
            title: 'Кол-во изделий на заказ',
            description: 'Сколько единиц данной позиции заказано на склад.'
        }
    },
    // 19. Столбец «Оприходовано по заказу»
    {
        attachTo: { element: '[data-testid="ModalShipmentsToIzed-TheadSclad-Capitalized"]' },
        content: {
            title: 'Оприходовано по заказу',
            description: 'Сколько единиц уже изготовлено и принято на склад по данному заказу.'
        }
    },
    // 20. Всего по заказам
    {
        attachTo: { element: '[data-testid="ModalShipmentsToIzed-ScladTotalLabel1"]' },
        content: {
            title: 'Всего по заказам',
            description: 'Суммарное количество позиции по всем заказам на склад.'
        }
    },
    // 21. Осталось сделать
    {
        attachTo: { element: '[data-testid="ModalShipmentsToIzed-ScladTotal-Label2"]' },
        content: {
            title: 'Осталось сделать',
            description: 'Сколько единиц ещё нужно произвести — разница между заказанным и оприходованным количеством.'
        }
    },

    // ============ ПРОИЗВОДСТВЕННЫЕ ЗАДАНИЯ ============

    // 21. Секция «Производственные задания»
    {
        attachTo: { element: '[data-testid="ModalShipmentsToIzed-ProductionTask-Title"]' },
        content: {
            title: 'Производственные задания',
            description: 'Список действующих производственных заданий (ПЗ) на изготовление данной позиции. Кликните по строке, чтобы открыть карточку ПЗ.'
        }
    },
    // 22. Столбец «№ Заказа» (ПЗ)
    {
        attachTo: { element: '[data-testid="ModalShipmentsToIzed-ProductionTask-Row-Number"]' },
        content: {
            title: '№ Заказа',
            description: 'Номер производственного задания. Используется для отслеживания на производстве.'
        }
    },
    // 23. Столбец «Дата создания» (ПЗ)
    {
        attachTo: { element: '[data-testid="ModalShipmentsToIzed-ProductionTask-Row-Date"]' },
        content: {
            title: 'Дата создания',
            description: 'Дата создания производственного задания.'
        }
    },
    // 24. Столбец «Кол-во на заказ» (ПЗ)
    {
        attachTo: { element: '[data-testid="ModalShipmentsToIzed-ProductionTask-Row-Colvo"]' },
        content: {
            title: 'Кол-во на заказ',
            description: 'Сколько единиц данной позиции необходимо изготовить по этому производственному заданию.'
        }
    },
    // 25. Столбец «Сделано в ПЗ»
    {
        attachTo: { element: '[data-testid="ModalShipmentsToIzed-ProductionTask-Row-Capitalized"]' },
        content: {
            title: 'Сделано в ПЗ',
            description: 'Сколько единиц уже изготовлено по данному производственному заданию. Позволяет отслеживать прогресс выполнения.'
        }
    }
];
