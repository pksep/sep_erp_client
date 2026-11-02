import type { TourStep } from '@/stores/onboarding';

/**
 * @title Маршрут операции металлообработки
 * @type Modal
 */
export const modalOperationPathMetaloworkingTour: TourStep[] = [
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
    attachTo: {
      element: '[data-tour-id="ModalOperationPathMetaloworking-Main"]'
    },
    content: {
      title: 'Маршрут операции металлообработки',
      description:
        'Основные элементы модального окна «Маршрут операции металлообработки».'
    }
  },
  {
    attachTo: {
      element:
        '[data-tour-id="ModalOperationPathMetaloworking-Button-Obnovit-1"]'
    },
    content: {
      title: 'Обновить',
      description: 'Выполняет действие «Обновить».'
    }
  },
  {
    attachTo: {
      element:
        '[data-tour-id="ModalOperationPathMetaloworking-Button-Pechat-2"]'
    },
    content: {
      title: 'Печать',
      description: 'Вывод списка задач на печать.'
    }
  },
  {
    attachTo: {
      element:
        '[data-tour-id="ModalOperationPathMetaloworking-Button-DobavitOtmetku-3"]'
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
      description: 'Порядковый номер в списке.'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="OperationPathInfo-Column-Operacii-4"]'
    },
    content: {
      title: 'Операции',
      description: 'кол-во операций в тех процессе'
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
        'Начало работ по операции текущего ПЗ. Календарь открывает выбор даты и времени для автоматического типа расчёта; кнопка «Сбросить» возвращает автоматический расчёт. У разделённой операции начало каждой доли задаётся отдельным календарём в её строке; обводка учитывает ручное начало именно этой доли. Общая дата операции не дублируется над назначениями. Отметки относятся ко всей операции и отображаются один раз в общем блоке правых столбцов на всю её высоту. Записи равномерно распределяются независимо от числа ответственных: лишние отметки не создают пустые строки слева и не растягивают отдельную долю. Выбор отметки выделяет её во всём блоке, без привязки к строке ответственного. После удаления дополнительных долей оставшееся назначение показывается как обычная операция: без подписи доли и количества у ресурсов в основном и остальном техпроцессе; ресурсы и начало работ сохраняются. Иконка руки поясняет тип расчёта или ручное начало. Только ячейка начала работ выделена обводкой: автоматический расчёт без ручного начала — фиолетовой, остальные типы расчёта и ручное начало — оранжевой. Исполнитель, оборудование и отметки не получают цветовую обводку. Изменение доступно при наличии права редактирования ПЗ.'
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
        'Стандартная формула времени для текущей операции ТП сущности. `Кол-во = 1`.'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="OperationPathInfo-Column-NormaVrItogoChMin-9"]'
    },
    content: {
      title: 'Норма вр., Итого ч/мин',
      description:
        'Стандартная формула времени для текущей операции ТП сущности. `Кол-во = "Заказано на складе"`.'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="OperationPathInfo-Column-OstalosVNormoChMin-10"]'
    },
    content: {
      title: 'Осталось в нормо ч/мин',
      description: 'Осталось в нормо ч/мин для текущей записи.'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="OperationPathInfo-Column-GotovnostV-11"]'
    },
    content: {
      title: 'Готовность в %',
      description:
        '`(кол-во сделанных по текущей операции отметок / "Заказано на складе") * 100%`'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="OperationPathInfo-Column-SdelanoSht-12"]'
    },
    content: {
      title: 'Сделано, шт',
      description: 'сделаное кол-во отметок по текущей операции'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="OperationPathInfo-Column-OstalosSdelatSht-13"]'
    },
    content: {
      title: 'Осталось сделать, шт.',
      description: 'оставшееся по текущей операции кол-во отметок'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="OperationPathInfo-Column-Stolbec14-14"]'
    },
    content: {
      title: 'Служебный столбец',
      description:
        'Выбор записи или доступ к дополнительным действиям со строкой.'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="OperationPathInfo-Column-DataIspolneniya-15"]'
    },
    content: {
      title: 'Дата исполнения',
      description: 'Плановая дата выполнения ПЗ или фактическая дата отметки.'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="OperationPathInfo-Column-KolVoSdelanoSht-16"]'
    },
    content: {
      title: 'Кол-во сделано, шт.',
      description: 'Кол-во сделано, шт. для текущей записи.'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="OperationPathInfo-Column-Ispolnitel-17"]'
    },
    content: {
      title: 'Исполнитель',
      description: 'Фильтрация по назначенному исполнителю.'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="Information-Button-IstoriyaIzmenenii-1"]'
    },
    content: {
      title: 'История изменений',
      description: 'Выполняет действие «История изменений».'
    }
  },
  {
    attachTo: { element: '[data-tour-id="Information-Column-Oboznachenie-1"]' },
    content: {
      title: 'Обозначение',
      description: '"Обозначение сущности."'
    }
  },
  {
    attachTo: { element: '[data-tour-id="Information-Column-Naimenovanie-2"]' },
    content: {
      title: 'Наименование',
      description: 'Наименование детали'
    }
  },
  {
    attachTo: {
      element:
        '[data-tour-id="Information-Column-NeobhodimoeKolVoPoZakazuSklada-3"]'
    },
    content: {
      title: 'Необходимое кол-во по заказу склада',
      description:
        'Сумма["Кол-во сущностей на ЗС" - "Оприходованное по ЗС кол-во"]'
    }
  },
  {
    attachTo: {
      element:
        '[data-tour-id="Information-Column-UrovenGotovnostiKKomplektaciiPoPz-4"]'
    },
    content: {
      title: 'Уровень готовности к комплектации по ПЗ',
      description: 'Уровень готовности к комплектации по ПЗ для текущей записи.'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="TableAssemblyOrders-OrdersNumberOrderColumn"]'
    },
    content: {
      title: '№ заказа',
      description: '№ заказа для текущей записи.'
    }
  },
  {
    attachTo: {
      element:
        '[data-tour-id="TableAssemblyOrders-OrdersPlannedShipmentDateColumn"]'
    },
    content: {
      title: 'Дата плановой отгрузки',
      description: 'Ближайшая плановая дата отгрузки по задачам на отгрузку.'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="TableAssemblyOrders-OrdersCustomerColumn"]'
    },
    content: {
      title: 'Заказчик',
      description: 'Компания-покупатель или склад.'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="TableAssemblyOrders-OrdersQuantityColumn"]'
    },
    content: {
      title: 'Кол-во',
      description: 'Заказанное кол-во по ЗП и по ЗС'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="ComplectationTableNew-Column-Izobrazhenie-1"]'
    },
    content: {
      title: 'Изображение',
      description: 'превью детали'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="ComplectationTableNew-Column-Oboznachenie-2"]'
    },
    content: {
      title: 'Обозначение',
      description: '"Обозначение сущности."'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="ComplectationTableNew-Column-Naimenovanie-3"]'
    },
    content: {
      title: 'Наименование',
      description: 'Наименование детали'
    }
  },
  {
    attachTo: {
      element:
        '[data-tour-id="ComplectationTableNew-Column-ProcentVypolneniya-4"]'
    },
    content: {
      title: 'Процент выполнения',
      description: 'Процент выполнения для текущей записи.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="ComplectationTableNew-Column-Ei-5"]' },
    content: {
      title: 'ЕИ',
      description: 'Единица измерения сущности.'
    }
  },
  {
    attachTo: {
      element:
        '[data-tour-id="ComplectationTableNew-Column-PlaniruemayaDataPrihoda-6"]'
    },
    content: {
      title: 'Планируемая дата прихода',
      description: 'Планируемая дата прихода для текущей записи.'
    }
  },
  {
    attachTo: {
      element:
        '[data-tour-id="ComplectationTableNew-Column-TrebuemoeDataIzgotovleniya-8"]'
    },
    content: {
      title: 'Требуемая дата изготовления',
      description: 'Требуемая дата изготовления для текущей записи.'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="ComplectationTableNew-Column-KolVoNa1Sb-9"]'
    },
    content: {
      title: 'Кол-во на 1 СБ',
      description: 'Кол-во на 1 СБ для текущей записи.'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="ComplectationTableNew-Column-SvobodnoeKolVo-10"]'
    },
    content: {
      title: 'Свободное кол-во',
      description: '"Кол-во на складе" - "в наборах"'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="ComplectationTableNew-Column-PotrebnostPoPz-11"]'
    },
    content: {
      title: 'Потребность по ПЗ',
      description: 'Потребность по ПЗ для текущей записи.'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="ComplectationTableNew-Column-DeficitPoPz-12"]'
    },
    content: {
      title: 'Дефицит по ПЗ',
      description: 'Дефицит по ПЗ для текущей записи.'
    }
  },
  {
    attachTo: {
      element:
        '[data-tour-id="ComplectationTableNew-Column-PotrebnostPoZakazamSklada-13"]'
    },
    content: {
      title: 'Потребность по заказам склада',
      description: 'Потребность по заказам склада указанной сущности.'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="ComplectationTableNew-Column-DeficitVsego-14"]'
    },
    content: {
      title: 'Дефицит всего',
      description: 'Дефицит всего для текущей записи.'
    }
  },
  {
    attachTo: {
      element:
        '[data-tour-id="ComplectationTableNew-Column-PotrebnostPoZakazamPokupatelya-15"]'
    },
    content: {
      title: 'Потребность по заказам покупателя',
      description: 'Потребность по заказам покупателя для текущей записи.'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="ModalOperationPath-Button-Obnovit-1"]'
    },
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
      description: 'Вывод списка задач на печать.'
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
  }
];
