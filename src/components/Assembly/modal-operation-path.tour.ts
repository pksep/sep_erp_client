import type { TourStep } from '@/stores/onboarding';

/**
 * @title Производственный путь сборки
 * @type Modal
 */
export const modalOperationPathTour: TourStep[] = [
  {
    attachTo: { element: '[data-tour-id="OperationPathOrders-Orders"]' },
    content: {
      title: 'Связанные производственные задания и заказы',
      description:
        'Окно имеет единый вид при любом способе открытия. При открытии из конкретного ПЗ галочка стоит у этого задания. Без переданного ПЗ выбран общий контекст — галочка у заголовка «Заказы склада»; сумма видимых ЗС показана в скобках прямо в заголовке, например «Заказы склада (24)». Выбор ПЗ переключает путь на задание, флажок заголовка ЗС возвращает общий контекст. Единая таблица содержит группы «Производственные задания», «Заказы склада» и «Заказы покупателей»: номер, дату создания, требуемую готовность, количество и статус. ПЗ готово после выполнения всех операций текущей сущности; ЗС — при выполнении количества; ЗП — при отсутствии дефицита: отрицательное значение дефицита означает «Не готово», ноль — «Готово». Номера ЗС и ЗП открывают карточки склада и отгрузки; после закрытия данные обновляются с сохранением выбранного контекста. Разделение относится к ПЗ.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="OperationPathInfo-User"]' },
    content: {
      title: 'Исполнитель операции',
      description:
        'Исполнители выбранного ПЗ. Как в остальном техпроцессе, каждое назначение занимает отдельную строку: исполнитель, оборудование, собственные даты, просрочки, выполненное количество и остаток. Номер и название операции объединены. У ресурсов разделённой операции указаны количество доли и сделанное количество в формате «количество/сделано». Синяя ссылка открывает ПЗ исполнителя; кнопка сброса расположена вплотную к названию и открывает список смены исполнителя. Если ресурс не назначен, кнопка «Выбрать» открывает тот же список. Кнопка «+» отдельно открывает разделение операции. В «Остальном технологическом процессе» такая кнопка есть и у исполнителя, и у оборудования; обе открывают форму выбранных ПЗ и операции, после сохранения таблица обновляется.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="OperationPathInfo-Equipment"]' },
    content: {
      title: 'Оборудование операции',
      description:
        'Оборудование каждой доли показано синей ссылкой с кнопкой смены вплотную к названию. Ссылка открывает ПЗ оборудования; кнопка смены и «Выбрать» в пустой ячейке открывают список оборудования, как в остальном техпроцессе. Выбор сохраняется для конкретной доли, после чего обе таблицы обновляются. Кнопка «+» открывает разделение операции. В форме разделения операции можно перейти к разделению ПЗ; после сохранения данные пути обновляются.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="OperationPathTasks-Selection"]' },
    content: {
      title: 'Количество для производственного пути',
      description:
        'Выберите ПЗ, чтобы увидеть его количество, готовность и отметки. Пункт «ЗАКАЗАНО НА СКЛАД» всегда доступен и возвращает стандартный производственный путь. При открытии из ПЗ задание выбирается автоматически.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="ModalOperationPath-Main"]' },
    content: {
      title: 'Производственный путь',
      description:
        'Здесь показаны сущность, операции, отметки и комплектация производственной позиции.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="Information-Operation"]' },
    content: {
      title: 'Обновить',
      description: 'Выполняет действие «Обновить».'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="ModalOperationPath-Button-Pechat-2"]'
    },
    content: {
      title: 'Печать',
      description: 'Вывод текущего состояния табло на печать.'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="ModalOperationPath-Button-DobavitOtmetku-3"]'
    },
    content: {
      title: 'Добавить отметку',
      description: 'Выполняет действие «Добавить отметку».'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="OperationPathInfo-Column-Prinadlezhnost-1"]'
    },
    content: {
      title: 'Принадлежность',
      description: 'Принадлежность для текущей записи.'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="OperationPathInfo-Column-Otmetki-2"]'
    },
    content: {
      title: 'Отметки',
      description: 'Отметки для текущей записи.'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="OperationPathInfo-Column-Element-3"]'
    },
    content: {
      title: '№',
      description: 'Порядковый номер в списке'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="OperationPathInfo-Column-Operacii-4"]'
    },
    content: {
      title: 'Операции',
      description:
        'Операции производственного пути. Только ячейка «Начало работ по операции» выделена обводкой: автоматический расчёт без ручного начала — фиолетовой, остальные типы расчёта и ручное начало — оранжевой. Исполнитель, оборудование и отметки не получают цветовую обводку.'
    }
  },
  {
    attachTo: {
      element:
        '[data-tour-id="OperationPathInfo-Column-NachaloRabotPoOperacii-5"]'
    },
    content: {
      title: 'Начало работ по операции',
      description:
        'Начало работ по операции текущего ПЗ. Календарь открывает выбор даты и времени для автоматического типа расчёта; кнопка «Сбросить» возвращает автоматический расчёт. У разделённой операции начало каждой доли задаётся отдельным календарём в её строке; обводка учитывает ручное начало именно этой доли. Общая дата операции не дублируется над назначениями. Отметки относятся ко всей операции и отображаются один раз в общем блоке правых столбцов на всю её высоту. Записи равномерно распределяются независимо от числа ответственных: лишние отметки не создают пустые строки слева и не растягивают отдельную долю. Выбор отметки выделяет её во всём блоке, без привязки к строке ответственного. После удаления дополнительных долей оставшееся назначение показывается как обычная операция: без подписи доли и количества у ресурсов в основном и остальном техпроцессе; ресурсы и начало работ сохраняются. Иконка руки поясняет тип расчёта или ручное начало. Изменение доступно при наличии права редактирования ПЗ.'
    }
  },
  {
    attachTo: {
      element:
        '[data-tour-id="OperationPathInfo-Column-DataTrebuemoiGotovnostiNaOperaciyu-6"]'
    },
    content: {
      title: 'Дата требуемой готовности на операцию',
      description: 'Дата требуемой готовности на операцию для текущей записи.'
    }
  },
  {
    attachTo: {
      element:
        '[data-tour-id="OperationPathInfo-Column-RaschetnayaDataIzgotovleniyaNaOperaciyu-7"]'
    },
    content: {
      title: 'Расчётная дата изготовления на операцию',
      description: 'Расчётная дата изготовления на операцию для текущей записи.'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="OperationPathInfo-Column-NormaVrNa1ShtChMin-8"]'
    },
    content: {
      title: 'Норма вр., на 1 шт, ч/мин',
      description:
        'Операция, из которой открыт производственный путь; при открытии без указания операции показана первая операция технологического процесса. Если операция отсутствует, показан прочерк.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="Information-Executer"]' },
    content: {
      title: 'Исполнитель',
      description:
        'Исполнитель отображаемой операции. Когда изменение доступно, можно выбрать другого исполнителя из списка.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="Information-Ordered"]' },
    content: {
      title: 'Заказано',
      description:
        'Остаток заказа склада: заказанное количество минус изготовленное, не ниже нуля. Выбор ПЗ не меняет это значение.'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="Information-OrderedByProductionTask"]'
    },
    content: {
      title: 'Заказано по ПЗ',
      description:
        'Количество по выбранному производственному заданию. Без выбранного ПЗ показано общее количество по связанным ПЗ. Если данные отсутствуют, показано «—».'
    }
  },
  {
    attachTo: { element: '[data-tour-id="OperationPathTasks-Selection"]' },
    content: {
      title: 'Таблица заказов',
      description:
        'Список ПЗ текущей сущности и строка «Заказано на склад». Выбор строки определяет количество и отметки в производственном пути.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="OperationPathTasks-Checkbox"]' },
    content: {
      title: 'Выбор заказа',
      description:
        'Флажок выбирает одно ПЗ или строку «Заказано на склад». Выбор определяет количество и отметки в производственном пути.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="OperationPathTasks-Drag"]' },
    content: {
      title: 'Перетаскивание',
      description:
        'Перетащите ПЗ за значок в этой колонке, чтобы изменить порядок в общей производственной очереди. Порядок сохраняется на сервере; после пересчёта обновляются даты. Складскую строку и архивные ПЗ перемещать нельзя.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="OperationPathTasks-Popover"]' },
    content: {
      title: 'Меню действий',
      description:
        'При клике по троеточию доступно открытие модального окна «Разделить ПЗ».'
    }
  },
  {
    attachTo: { element: '[data-tour-id="OperationPathTasks-OrderNumber"]' },
    content: {
      title: '№ заказа',
      description: 'Номер производственного задания.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="OperationPathTasks-CreationDate"]' },
    content: {
      title: 'Дата создания',
      description: 'Дата создания производственного задания.'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="OperationPathTasks-RequiredReadyTime"]'
    },
    content: {
      title: 'Требуемое время готовности',
      description:
        'Дата и время, к которым сущность должна быть готова для выполнения производственного задания.'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="OperationPathTasks-OrderedQuantity"]'
    },
    content: {
      title: 'Кол-во на заказ',
      description: 'Необходимое количество сущностей на заказ.'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="OperationPathTasks-CompletedQuantity"]'
    },
    content: {
      title: 'Сделано в ПЗ',
      description:
        'Сколько единиц уже изготовлено по данному производственному заданию. Позволяет отслеживать прогресс выполнения.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="OperationPathTasks-Stock"]' },
    content: {
      title: 'Заказано на склад',
      description:
        'Выбирает общий производственный путь по складскому заказу; в скобках показано заказанное на склад количество.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="Information-Designation"]' },
    content: {
      title: 'Обозначение',
      description: 'Обозначение сущности.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="Information-Name"]' },
    content: {
      title: 'Наименование',
      description:
        'Наименование сущности. Нажмите на название, чтобы открыть карточку сборочной единицы или изделия.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="Information-RequiredQuantity"]' },
    content: {
      title: 'Необходимое кол-во по заказу склада',
      description:
        'Остаток заказа склада: заказанное количество минус изготовленное, не ниже нуля.'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="Information-ComplectationReadiness"]'
    },
    content: {
      title: 'Уровень готовности к комплектации по ПЗ',
      description:
        'Процент готовности к комплектации, загружаемый отдельным запросом к серверу.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="Information-Media"]' },
    content: {
      title: 'Медиа',
      description:
        'Изображения, документы и другие вложения, связанные с сущностью.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="OperationPathInfo-Table"]' },
    content: {
      title: 'Производственный путь',
      description:
        'Таблица операций активного технологического процесса и отметок; выбранное ПЗ определяет количество и состав отметок.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="OperationPathInfo-OperationsGroup"]' },
    content: {
      title: 'Операции',
      description: 'Операции технологического процесса сущности.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="OperationPathInfo-Number"]' },
    content: {
      title: '№',
      description: 'Порядковый номер в списке.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="OperationPathInfo-Operation"]' },
    content: {
      title: 'Операции',
      description: 'Операции технологического процесса сущности.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="OperationPathInfo-StartTime"]' },
    content: {
      title: 'Начало работ по операции',
      description:
        'Дата начала работ по операции: определяется <a href="https://pksep.github.io/erp_docs/guide/formulas/0001-formulas.html#start-time-by-operation" target="_blank" class="link">очередностью</a> выполнения или задаётся вручную. При отсутствии даты показан прочерк.'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="OperationPathInfo-WorkStartReadinessDelay"]'
    },
    content: {
      title: 'Просрочка готовности начала работ, ч',
      description:
        'Для первой операции сборки: начало работ минус самая поздняя расчётная дата изготовления ребёнка, дефицитного именно для этой комплектации.<br /><br />Для первой операции металлообработки: начало работ минус самая поздняя планируемая дата незакрытой поставки материала заготовки или материала из спецификации детали.<br /><br />Для второй и последующих операций: начало работ предыдущей операции минус расчётная дата изготовления на текущую операцию.'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="OperationPathInfo-CalculatedStartTimeDelay"]'
    },
    content: {
      title: 'Просрочка расчётного начала работ, ч',
      description:
        '<a href="https://pksep.github.io/erp_docs/guide/formulas/0001-formulas.html#delay-calculated-start-time" target="_blank" rel="noopener noreferrer">Требуемая дата готовности – Расчётная дата изготовления</a>'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="OperationPathInfo-CalculatedStartTime"]'
    },
    content: {
      title: 'Расчётная дата начала работ',
      description:
        'Дата начала операции, рассчитанная сервером обратным планированием от даты готовности с учётом нормы времени и рабочих часов.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="OperationPathInfo-RequiredTime"]' },
    content: {
      title: 'Дата требуемой готовности на операцию',
      description:
        '<a href="https://pksep.github.io/erp_docs/guide/formulas/0001-formulas.html#calculated-create-time-by-operation" target="_blank" class="link">Дата</a>, к которой сущность по операции должна быть готова.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="OperationPathInfo-PlannedTime"]' },
    content: {
      title: 'Расчётная дата изготовления на операцию',
      description:
        'Расчётная дата выполнения операции: начало работ + подготовительное время + (основное время + вспомогательное) × количество выбранного ПЗ или заказа склада.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="OperationPathInfo-TimePerUnit"]' },
    content: {
      title: 'Норма вр., на 1 шт, ч/мин',
      description: 'Норма времени операции для одной штуки.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="OperationPathInfo-TotalTime"]' },
    content: {
      title: 'Норма вр., Итого ч/мин',
      description:
        'Норма времени для количества выбранного ПЗ или остатка заказа склада.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="OperationPathInfo-RemainingTime"]' },
    content: {
      title: 'Осталось в нормо ч/мин',
      description: 'Норма времени на оставшееся по операции количество.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="OperationPathInfo-Readiness"]' },
    content: {
      title: 'Готовность в %',
      description:
        'Доля сделанного количества от выбранного ПЗ или складского заказа.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="OperationPathInfo-Completed"]' },
    content: {
      title: 'Сделано, шт',
      description: 'Количество выполненных отметок по текущей операции.'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="OperationPathInfo-RemainingQuantity"]'
    },
    content: {
      title: 'Осталось сделать, шт.',
      description:
        'Остаток по операции для выбранного ПЗ или складского заказа.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="OperationPathInfo-MarksGroup"]' },
    content: {
      title: 'Отметки',
      description: 'Здесь показаны дата, количество и исполнитель отметок.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="OperationPathInfo-MarkActions"]' },
    content: {
      title: 'Действия с отметкой',
      description:
        'В строке отметки доступны действия по её состоянию и правам пользователя.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="OperationPathInfo-MarkDate"]' },
    content: {
      title: 'Дата исполнения',
      description: 'Фактическая дата отметки.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="OperationPathInfo-MarkQuantity"]' },
    content: {
      title: 'Кол-во сделано, шт.',
      description: 'Количество, указанное в отметке.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="OperationPathInfo-MarkExecutor"]' },
    content: {
      title: 'Исполнитель',
      description: 'ФИО исполнителя.'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="ModalOperationPath-AdditionalProcess"]'
    },
    content: {
      title: 'Остальной технологический процесс',
      description:
        'Таблица операций по производственным заданиям текущей производственной позиции.'
    }
  },
  {
    attachTo: {
      element:
        '[data-tour-id="OperationPathAdditionalProcess-NoProductionTask"]'
    },
    content: {
      title: 'У сущности нет ПЗ',
      description:
        'Если связанных ПЗ нет, здесь показано пустое состояние вместо таблицы.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="OperationByPTTable-Column-Pz-1"]' },
    content: {
      title: '№ ПЗ',
      description: 'Номер производственного задания.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="OperationByPTTable-OrderedByPt"]' },
    content: {
      title: 'Заказано по ПЗ',
      description: 'Количество позиции в производственном задании.'
    }
  },
  {
    attachTo: {
      element:
        '[data-tour-id="OperationByPTTable-Column-NaimenovanieOperacii-2"]'
    },
    content: {
      title: 'Наименование операции',
      description: 'Наименование операции для текущей записи.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="OperationByPTTable-Column-User"]' },
    content: {
      title: 'Исполнитель',
      description:
        'Исполнитель операции или её доли. Можно выбрать любого сотрудника; привязанные к типу операции отмечены зелёным кружком.'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="OperationByPTTable-Column-Stolbec3-3"]'
    },
    content: {
      title: 'Оборудование',
      description:
        'Оборудование операции или её доли. Столбец расположен рядом с исполнителем у МО и сборок. Можно выбрать любое оборудование; привязанное к типу операции отмечено зелёным кружком.'
    }
  },
  {
    attachTo: {
      element:
        '[data-tour-id="OperationByPTTable-Column-VremyaVypolneniya1ShtChMin-4"]'
    },
    content: {
      title: 'Время выполнения 1 шт ч/мин',
      description: 'Норма времени на изготовление одной штуки.'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="OperationByPTTable-Column-SdelanoPoPz-5"]'
    },
    content: {
      title: 'Сделано по ПЗ',
      description:
        'Изготовленное количество по этому производственному заданию.'
    }
  },
  {
    attachTo: {
      element:
        '[data-tour-id="OperationByPTTable-Column-RaschetnoeNachaloRabot-6"]'
    },
    content: {
      title: 'Расчётное начало работ',
      description:
        'Дата начала операции в ПЗ, рассчитанная сервером обратным планированием от даты готовности с учётом нормы времени и рабочих часов.'
    }
  },
  {
    attachTo: {
      element:
        '[data-tour-id="OperationByPTTable-Column-NachaloRabotPoOperacii-7"]'
    },
    content: {
      title: 'Начало работ по операции',
      description:
        'Дата начала операции в ПЗ: определяется <a href="https://pksep.github.io/erp_docs/guide/formulas/0001-formulas.html#start-time-by-operation" target="_blank" class="link">очередностью</a> выполнения или задаётся вручную. При отсутствии даты показан прочерк.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="OperationByPTTable-ReadinessDelay"]' },
    content: {
      title: 'Просрочка готовности начала работ, ч',
      description:
        'Для первой операции сборки: начало работ минус самая поздняя расчётная дата изготовления ребёнка, дефицитного именно для этой комплектации.<br /><br />Для первой операции металлообработки: начало работ минус самая поздняя планируемая дата незакрытой поставки материала заготовки или материала из спецификации детали.<br /><br />Для второй и последующих операций: начало работ предыдущей операции минус расчётная дата изготовления на текущую операцию.'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="OperationByPTTable-CalculatedStartTimeDelay"]'
    },
    content: {
      title: 'Просрочка расчётного начала работ, ч',
      description:
        '<a href="https://pksep.github.io/erp_docs/guide/formulas/0001-formulas.html#delay-calculated-start-time" target="_blank" rel="noopener noreferrer">Требуемая дата готовности – Расчётная дата изготовления</a>'
    }
  },
  {
    attachTo: { element: '[data-tour-id="OperationByPTTable-RequiredTime"]' },
    content: {
      title: 'Дата требуемой готовности на операцию',
      description:
        '<a href="https://pksep.github.io/erp_docs/guide/formulas/0001-formulas.html#calculated-create-time-by-operation" target="_blank" class="link">Дата</a>, к которой сущность по операции должна быть готова.'
    }
  },
  {
    attachTo: {
      element:
        '[data-tour-id="OperationByPTTable-Column-RaschetnayaDataIzgotovleniyaNaOperaciyuNaOperaciyu-8"]'
    },
    content: {
      title: 'Расчётная дата изготовления на операцию',
      description:
        'Расчётная дата выполнения операции: начало работ по операции + подготовительное время + (основное время + вспомогательное) × количество заказанного по ПЗ.'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="OperationByPTTable-ProductionDelay"]'
    },
    content: {
      title: 'Просрочка изготовления, ч',
      description:
        '<a href="https://pksep.github.io/erp_docs/guide/formulas/0001-formulas.html#delay-production" target="_blank" rel="noopener noreferrer">Количество часов</a> просрочки изготовления.'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="OperationByPTTable-Filter-Vybrat-2"]'
    },
    content: {
      title: 'Выбор исполнителя',
      description:
        'Выберите сотрудника для этой операции или доли. Повторный сотрудник в долях одной сборочной операции недоступен.'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="OperationByPTTable-Filter-Vybrat-1"]'
    },
    content: {
      title: 'Выбор оборудования',
      description:
        'Выберите оборудование для этой операции или доли. Занятое в другой операции МО оборудование недоступно.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="ModalOperationPath-Cbeds"]' },
    content: {
      title: 'Сборки',
      description:
        'Состав и потребность в сборочных единицах; таблица загружается при раскрытии.'
    }
  },
  {
    attachTo: {
      element:
        '[data-tour-id="ModalOperationPath-Cbeds"] [data-tour-id="ComplectationTableNew-Column-Izobrazhenie-1"]'
    },
    content: {
      title: 'Изображение',
      description: 'Превью сборки.'
    }
  },
  {
    attachTo: {
      element:
        '[data-tour-id="ModalOperationPath-Cbeds"] [data-tour-id="ComplectationTableNew-Column-Oboznachenie-2"]'
    },
    content: {
      title: 'Обозначение',
      description: 'Обозначение сборки.'
    }
  },
  {
    attachTo: {
      element:
        '[data-tour-id="ModalOperationPath-Cbeds"] [data-tour-id="ComplectationTableNew-Column-Naimenovanie-3"]'
    },
    content: {
      title: 'Наименование',
      description: 'Наименование сборки.'
    }
  },
  {
    attachTo: {
      element:
        '[data-tour-id="ModalOperationPath-Cbeds"] [data-tour-id="ComplectationTableNew-Column-ProcentVypolneniya-4"]'
    },
    content: {
      title: 'Процент выполнения',
      description: 'Готовность сборочной единицы или детали.'
    }
  },
  {
    attachTo: {
      element:
        '[data-tour-id="ModalOperationPath-Cbeds"] [data-tour-id="ComplectationTableNew-CalculatedProductionDate"]'
    },
    content: {
      title: 'Расчётная дата изготовления',
      description: 'Расчётная дата изготовления детали или сборочной единицы.'
    }
  },
  {
    attachTo: {
      element:
        '[data-tour-id="ComplectationTableNew-Column-TrebuemoeDataIzgotovleniya-8"]'
    },
    content: {
      title: 'Требуемая дата изготовления',
      description: 'Дата, к которой нужна деталь или сборочная единица.'
    }
  },
  {
    attachTo: {
      element:
        '[data-tour-id="ModalOperationPath-Cbeds"] [data-tour-id="ComplectationTableNew-Column-KolVoNa1Sb-9"]'
    },
    content: {
      title: 'Кол-во на 1 СБ',
      description: 'Количество компонента на одну сборочную единицу.'
    }
  },
  {
    attachTo: {
      element:
        '[data-tour-id="ModalOperationPath-Cbeds"] [data-tour-id="ComplectationTableNew-Column-SvobodnoeKolVo-10"]'
    },
    content: {
      title: 'Свободное кол-во',
      description: '"Кол-во на складе" - "в наборах"'
    }
  },
  {
    attachTo: {
      element:
        '[data-tour-id="ModalOperationPath-Cbeds"] [data-tour-id="ComplectationTableNew-Column-PotrebnostPoPz-11"]'
    },
    content: {
      title: 'Потребность по ПЗ',
      description:
        'Количество компонента, необходимое по производственным заданиям.'
    }
  },
  {
    attachTo: {
      element:
        '[data-tour-id="ModalOperationPath-Cbeds"] [data-tour-id="ComplectationTableNew-Column-DeficitPoPz-12"]'
    },
    content: {
      title: 'Дефицит по ПЗ',
      description:
        'Недостающее количество компонента для производственных заданий.'
    }
  },
  {
    attachTo: {
      element:
        '[data-tour-id="ModalOperationPath-Cbeds"] [data-tour-id="ComplectationTableNew-Column-PotrebnostPoZakazamSklada-13"]'
    },
    content: {
      title: 'Потребность по заказам склада',
      description: 'Количество компонента, необходимое по заказам склада.'
    }
  },
  {
    attachTo: {
      element:
        '[data-tour-id="ModalOperationPath-Cbeds"] [data-tour-id="ComplectationTableNew-Column-DeficitVsego-14"]'
    },
    content: {
      title: 'Дефицит всего',
      description: 'Общий недостаток компонента.'
    }
  },
  {
    attachTo: {
      element:
        '[data-tour-id="ModalOperationPath-Cbeds"] [data-tour-id="ComplectationTableNew-Column-PotrebnostPoZakazamPokupatelya-15"]'
    },
    content: {
      title: 'Потребность по заказам покупателя',
      description: 'Количество компонента, необходимое по заказам покупателей.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="ModalOperationPath-Detals"]' },
    content: {
      title: 'Детали',
      description:
        'Состав и потребность в деталях; таблица загружается при раскрытии.'
    }
  },
  {
    attachTo: {
      element:
        '[data-tour-id="ModalOperationPath-Detals"] [data-tour-id="ComplectationTableNew-Column-Izobrazhenie-1"]'
    },
    content: {
      title: 'Изображение',
      description: 'Превью детали.'
    }
  },
  {
    attachTo: {
      element:
        '[data-tour-id="ModalOperationPath-Detals"] [data-tour-id="ComplectationTableNew-Column-Oboznachenie-2"]'
    },
    content: {
      title: 'Обозначение',
      description: 'Обозначение детали.'
    }
  },
  {
    attachTo: {
      element:
        '[data-tour-id="ModalOperationPath-Detals"] [data-tour-id="ComplectationTableNew-Column-Naimenovanie-3"]'
    },
    content: {
      title: 'Наименование',
      description: 'Наименование детали.'
    }
  },
  {
    attachTo: {
      element:
        '[data-tour-id="ModalOperationPath-Detals"] [data-tour-id="ComplectationTableNew-Column-ProcentVypolneniya-4"]'
    },
    content: {
      title: 'Процент выполнения',
      description: 'Готовность сборочной единицы или детали.'
    }
  },
  {
    attachTo: {
      element:
        '[data-tour-id="ModalOperationPath-Detals"] [data-tour-id="ComplectationTableNew-CalculatedProductionDate"]'
    },
    content: {
      title: 'Расчётная дата изготовления',
      description: 'Расчётная дата изготовления детали или сборочной единицы.'
    }
  },
  {
    attachTo: {
      element:
        '[data-tour-id="ModalOperationPath-Detals"] [data-tour-id="ComplectationTableNew-ProductionDelay"]'
    },
    content: {
      title: 'Просрочка изготовления, ч',
      description:
        'Просрочка изготовления детали или сборочной единицы в часах.'
    }
  },
  {
    attachTo: {
      element:
        '[data-tour-id="ModalOperationPath-Detals"] [data-tour-id="ComplectationTableNew-Column-TrebuemoeDataIzgotovleniya-8"]'
    },
    content: {
      title: 'Требуемая дата изготовления',
      description: 'Дата, к которой нужна деталь или сборочная единица.'
    }
  },
  {
    attachTo: {
      element:
        '[data-tour-id="ModalOperationPath-Detals"] [data-tour-id="ComplectationTableNew-Column-KolVoNa1Sb-9"]'
    },
    content: {
      title: 'Кол-во на 1 СБ',
      description: 'Количество компонента на одну сборочную единицу.'
    }
  },
  {
    attachTo: {
      element:
        '[data-tour-id="ModalOperationPath-Detals"] [data-tour-id="ComplectationTableNew-Column-SvobodnoeKolVo-10"]'
    },
    content: {
      title: 'Свободное кол-во',
      description: '"Кол-во на складе" - "в наборах"'
    }
  },
  {
    attachTo: {
      element:
        '[data-tour-id="ModalOperationPath-Detals"] [data-tour-id="ComplectationTableNew-Column-PotrebnostPoPz-11"]'
    },
    content: {
      title: 'Потребность по ПЗ',
      description:
        'Количество компонента, необходимое по производственным заданиям.'
    }
  },
  {
    attachTo: {
      element:
        '[data-tour-id="ModalOperationPath-Detals"] [data-tour-id="ComplectationTableNew-Column-DeficitPoPz-12"]'
    },
    content: {
      title: 'Дефицит по ПЗ',
      description:
        'Недостающее количество компонента для производственных заданий.'
    }
  },
  {
    attachTo: {
      element:
        '[data-tour-id="ModalOperationPath-Detals"] [data-tour-id="ComplectationTableNew-Column-PotrebnostPoZakazamSklada-13"]'
    },
    content: {
      title: 'Потребность по заказам склада',
      description: 'Количество компонента, необходимое по заказам склада.'
    }
  },
  {
    attachTo: {
      element:
        '[data-tour-id="ModalOperationPath-Detals"] [data-tour-id="ComplectationTableNew-Column-DeficitVsego-14"]'
    },
    content: {
      title: 'Дефицит всего',
      description: 'Общий недостаток компонента.'
    }
  },
  {
    attachTo: {
      element:
        '[data-tour-id="ModalOperationPath-Detals"] [data-tour-id="ComplectationTableNew-Column-PotrebnostPoZakazamPokupatelya-15"]'
    },
    content: {
      title: 'Потребность по заказам покупателя',
      description: 'Количество компонента, необходимое по заказам покупателей.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="ModalOperationPath-Materials"]' },
    content: {
      title: 'Материалы',
      description:
        'Покупные и расходные материалы; таблица загружается при раскрытии.'
    }
  },
  {
    attachTo: {
      element:
        '[data-tour-id="ModalOperationPath-Materials"] [data-tour-id="ComplectationTableNew-Column-Izobrazhenie-1"]'
    },
    content: {
      title: 'Изображение',
      description: 'Превью материала.'
    }
  },
  {
    attachTo: {
      element:
        '[data-tour-id="ModalOperationPath-Materials"] [data-tour-id="ComplectationTableNew-Column-Oboznachenie-2"]'
    },
    content: {
      title: 'Обозначение',
      description: 'Обозначение материала.'
    }
  },
  {
    attachTo: {
      element:
        '[data-tour-id="ModalOperationPath-Materials"] [data-tour-id="ComplectationTableNew-Column-Naimenovanie-3"]'
    },
    content: {
      title: 'Наименование',
      description: 'Наименование материала.'
    }
  },
  {
    attachTo: {
      element:
        '[data-tour-id="ModalOperationPath-Materials"] [data-tour-id="ComplectationTableNew-Column-Ei-5"]'
    },
    content: {
      title: 'ЕИ',
      description: 'Единица измерения материала.'
    }
  },
  {
    attachTo: {
      element:
        '[data-tour-id="ModalOperationPath-Materials"] [data-tour-id="ComplectationTableNew-Column-PlaniruemayaDataPrihoda-6"]'
    },
    content: {
      title: 'Планируемая дата прихода',
      description: 'Самая ранняя планируемая дата прихода материала.'
    }
  },
  {
    attachTo: {
      element:
        '[data-tour-id="ModalOperationPath-Materials"] [data-tour-id="ComplectationTableNew-Column-KolVoNa1Sb-9"]'
    },
    content: {
      title: 'Кол-во на 1 СБ',
      description: 'Количество компонента на одну сборочную единицу.'
    }
  },
  {
    attachTo: {
      element:
        '[data-tour-id="ModalOperationPath-Materials"] [data-tour-id="ComplectationTableNew-Column-SvobodnoeKolVo-10"]'
    },
    content: {
      title: 'Свободное кол-во',
      description: '"Кол-во на складе" - "в наборах"'
    }
  },
  {
    attachTo: {
      element:
        '[data-tour-id="ModalOperationPath-Materials"] [data-tour-id="ComplectationTableNew-Column-PotrebnostPoPz-11"]'
    },
    content: {
      title: 'Потребность по ПЗ',
      description:
        'Количество компонента, необходимое по производственным заданиям.'
    }
  },
  {
    attachTo: {
      element:
        '[data-tour-id="ModalOperationPath-Materials"] [data-tour-id="ComplectationTableNew-Column-DeficitPoPz-12"]'
    },
    content: {
      title: 'Дефицит по ПЗ',
      description:
        'Недостающее количество компонента для производственных заданий.'
    }
  },
  {
    attachTo: {
      element:
        '[data-tour-id="ModalOperationPath-Materials"] [data-tour-id="ComplectationTableNew-Column-PotrebnostPoZakazamSklada-13"]'
    },
    content: {
      title: 'Потребность по заказам склада',
      description: 'Количество компонента, необходимое по заказам склада.'
    }
  },
  {
    attachTo: {
      element:
        '[data-tour-id="ModalOperationPath-Materials"] [data-tour-id="ComplectationTableNew-Column-DeficitVsego-14"]'
    },
    content: {
      title: 'Дефицит всего',
      description: 'Общий недостаток компонента.'
    }
  },
  {
    attachTo: {
      element:
        '[data-tour-id="ModalOperationPath-Materials"] [data-tour-id="ComplectationTableNew-Column-PotrebnostPoZakazamPokupatelya-15"]'
    },
    content: {
      title: 'Потребность по заказам покупателя',
      description: 'Количество компонента, необходимое по заказам покупателей.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="ModalOperationPath-Cancel"]' },
    content: {
      title: 'Отменить',
      description: 'Закрытие окна.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="ModalOperationPath-Refresh"]' },
    content: {
      title: 'Обновить',
      description: 'Выполняет действие «Обновить».'
    }
  },
  {
    attachTo: { element: '[data-tour-id="ModalOperationPath-Print"]' },
    content: {
      title: 'Печать',
      description:
        'Откройте «Выбор столбцов», отметьте нужные поля и нажмите «Печатать». На печать попадут только выбранные столбцы этой таблицы; экранные данные и экспорт Excel не изменяются.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="ModalOperationPath-Export"]' },
    content: {
      title: 'Экспорт в EXCEL',
      description:
        'Кнопка предназначена для выгрузки списка операций в Excel, когда действие доступно.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="ModalOperationPath-History"]' },
    content: {
      title: 'История изменений',
      description: 'Выполняет действие «История изменений».'
    }
  },
  {
    attachTo: { element: '[data-tour-id="ModalOperationPath-AddMark"]' },
    content: {
      title: 'Добавить отметку',
      description:
        'Создаёт отметку для выбранной операции, когда действие доступно.'
    }
  }
];
