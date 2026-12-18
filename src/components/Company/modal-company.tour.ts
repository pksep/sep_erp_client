import tourActionDescriptions from '@/extensions/tour-action-descriptions.json';
import type { TourStep } from '@/stores/onboarding';

const modalSelector = '[data-tour-id="ModalCompany-Main"]';

const companyPopperOptions = {
  placement: 'bottom-start',
  modifiers: [
    { name: 'offset', options: { offset: [0, 22] } },
    {
      name: 'preventOverflow',
      options: { altAxis: true, padding: 16, tether: false }
    }
  ]
};

/**
 * @title Компания
 * @type Modal
 */
export const modalCompanyTour: TourStep[] = [
  {
    attachTo: { element: modalSelector },
    content: {
      title: 'Карточка компании',
      description:
        'В карточке компании можно просмотреть и обновить реквизиты и контакты, проверить поставки и связанные позиции, открыть прикреплённые документы.'
    }
  },
  {
    attachTo: {
      element: `${modalSelector} [data-tour-id="ModalCompany-History"]`
    },
    content: {
      title: 'История изменений',
      description: 'Показывает, кто и когда изменял карточку компании.'
    }
  },
  {
    attachTo: {
      element: `${modalSelector} [data-tour-id="ModalCompany-Attention"]`
    },
    content: {
      title: 'Выделить в поиске',
      description:
        'Отметка выделяет компанию в базе и позволяет найти её через фильтр по отметке.'
    }
  },
  {
    attachTo: {
      element: `${modalSelector} [data-tour-id="ModalCompany-Provider"]`
    },
    content: {
      title: 'Поставщик',
      description: 'Отметка, что компания поставляет позиции.'
    }
  },
  {
    attachTo: {
      element: `${modalSelector} [data-tour-id="ModalCompany-Buyer"]`
    },
    content: {
      title: 'Покупатель',
      description: 'Отметка, что компания покупает продукцию.'
    }
  },
  {
    attachTo: {
      element: `${modalSelector} [data-tour-id="ModalCompany-Dealer"]`
    },
    content: {
      title: 'Дилер',
      description: 'Отметка, что компания является дилером.'
    }
  },
  {
    attachTo: {
      element: `${modalSelector} [data-tour-id="ModalCompany-Name"]`
    },
    content: {
      title: 'Наименование',
      description: 'Название компании.'
    },
    options: { popper: companyPopperOptions }
  },
  {
    attachTo: { element: `${modalSelector} [data-tour-id="ModalCompany-Inn"]` },
    content: {
      title: 'ИНН',
      description: 'Идентификационный номер налогоплательщика.'
    },
    options: { popper: companyPopperOptions }
  },
  {
    attachTo: { element: `${modalSelector} [data-tour-id="ModalCompany-Kpp"]` },
    content: {
      title: 'КПП',
      description: 'Код причины постановки на налоговый учёт.'
    },
    options: { popper: companyPopperOptions }
  },
  {
    attachTo: {
      element: `${modalSelector} [data-tour-id="ModalCompany-Requisites"]`
    },
    content: {
      title: 'Реквизиты',
      description:
        'В таблице указаны адрес, телефон, сайт, электронная почта и другие реквизиты компании.'
    }
  },
  {
    attachTo: {
      element: `${modalSelector} [data-tour-id="RequisiteTable-Field-Pole1-1"]`
    },
    content: {
      title: 'Значение реквизита',
      description:
        'Значение дополнительного реквизита в соответствии с его типом.'
    }
  },
  {
    attachTo: {
      element: `${modalSelector} [data-tour-id="RequisiteTable-OptionalType"]`
    },
    content: {
      title: 'Выбрать тип реквизита',
      description: 'Тип дополнительного реквизита.'
    }
  },
  {
    attachTo: {
      element: `${modalSelector} [data-tour-id="RequisiteTable-Remove"]`
    },
    content: {
      title: 'Убрать реквизит',
      description: 'Убирает дополнительный реквизит из карточки.'
    }
  },
  {
    attachTo: {
      element: `${modalSelector} [data-tour-id="RequisiteTable-Button-Dobavit-2"]`
    },
    content: {
      title: 'Добавить реквизит',
      description:
        'Добавляет строку с полями типа и значения дополнительного реквизита.'
    }
  },
  {
    attachTo: {
      element: `${modalSelector} [data-tour-id="ModalCompany-Contacts"]`
    },
    content: {
      title: 'Контакты',
      description:
        'В таблице перечислены контакты компании. По двойному нажатию на строку открывается карточка контакта.'
    }
  },
  {
    attachTo: {
      element: `${modalSelector} [data-tour-id="AttachContactComponent-Column-Element-1"]`
    },
    content: {
      title: '№',
      description: 'Порядковый номер строки в таблице.'
    }
  },
  {
    attachTo: {
      element: `${modalSelector} [data-tour-id="AttachContactComponent-Column-Fio-2"]`
    },
    content: {
      title: 'ФИО',
      description: 'Фамилия, имя и отчество контакта.'
    }
  },
  {
    attachTo: {
      element: `${modalSelector} [data-tour-id="AttachContactComponent-Column-Dolzhnost-3"]`
    },
    content: {
      title: 'Должность',
      description: 'Должность контакта в компании.'
    }
  },
  {
    attachTo: {
      element: `${modalSelector} [data-tour-id="AttachContactComponent-Remove"]`
    },
    content: {
      title: 'Убрать контакт',
      description: 'Убирает контакт из списка контактов компании.'
    }
  },
  {
    attachTo: {
      element: `${modalSelector} [data-tour-id="AttachContactComponent-Button-Dobavit-1"]`
    },
    content: {
      title: 'Добавить контакт',
      description: 'Открывает форму нового контакта для компании.'
    }
  },
  {
    attachTo: {
      element: `${modalSelector} [data-tour-id="AttachContactComponent-Button-DobavitIzBazy-2"]`
    },
    content: {
      title: 'Добавить из базы',
      description: 'Открывает список контактов для привязки к компании.'
    }
  },
  {
    attachTo: {
      element: `${modalSelector} [data-tour-id="ModalCompany-Note"]`
    },
    content: {
      title: 'Примечание',
      description: 'Описание компании или служебное примечание к ней.'
    }
  },
  {
    attachTo: {
      element: `${modalSelector} [data-tour-id="ModalCompany-Files"]`
    },
    content: {
      title: 'Медиа файлы',
      description:
        'Изображения, документы и другие вложения, связанные с сущностью.'
    }
  },
  {
    attachTo: {
      element: `${modalSelector} [data-tour-id="AttachFileComponent-Preview"]`
    },
    content: {
      title: 'Предпросмотр файлов',
      description: 'Показывает выбранный файл. Стрелки переключают вложения.'
    }
  },
  {
    attachTo: {
      element: `${modalSelector} [data-tour-id="TableDocument-Column-Element-1"]`
    },
    content: {
      title: '№',
      description: 'Порядковый номер строки в таблице.'
    }
  },
  {
    attachTo: {
      element: `${modalSelector} [data-tour-id="TableDocument-Column-Faily-2"]`
    },
    content: {
      title: 'Файлы',
      description: 'По нажатию на имя файла открывается его карточка.'
    }
  },
  {
    attachTo: {
      element: `${modalSelector} [data-tour-id="TableDocument-SelectAll"]`
    },
    content: {
      title: 'Выбор файлов',
      description:
        'Флажки отмечают файлы. Флажок в заголовке отмечает все доступные файлы.'
    }
  },
  {
    attachTo: {
      element: `${modalSelector} [data-tour-id="TableDocument-Button-Pechat-1"]`
    },
    content: {
      title: 'Печать',
      description: tourActionDescriptions.printSelectedFiles
    },
    options: { popper: { ...companyPopperOptions, placement: 'bottom-end' } }
  },
  {
    attachTo: {
      element: `${modalSelector} [data-tour-id="TableDocument-Button-Udalit-2"]`
    },
    content: {
      title: 'В архив',
      description: 'Убирает выбранные файлы из списка вложений компании.'
    }
  },
  {
    attachTo: {
      element: `${modalSelector} [data-tour-id="AttachFileComponent-DragAndDrop"]`
    },
    content: {
      title: 'Загрузка файлов',
      description:
        'Область загрузки принимает файлы, перетащенные или выбранные на устройстве.'
    }
  },
  {
    attachTo: {
      element: `${modalSelector} [data-tour-id="AttachFileComponent-Button-DobavitIzBazy-1"]`
    },
    content: {
      title: 'Добавить из базы',
      description: 'Открывает базу файлов для выбора вложений.'
    }
  },
  {
    attachTo: {
      element: `${modalSelector} [data-tour-id="CompanyOrders-Title"]`
    },
    content: {
      title: 'Поставки/покупки',
      description:
        'В таблице показаны поставки компании, их суммы, сроки и статусы. Нажатие на строку выбирает поставку.'
    }
  },
  {
    attachTo: {
      element: `${modalSelector} [data-tour-id="FilterOrders-Supplies"]`
    },
    content: {
      title: 'Поставки компании',
      description: 'Выбирает режим поставок. Доступно при отметке «Поставщик».'
    }
  },
  {
    attachTo: {
      element: `${modalSelector} [data-tour-id="FilterOrders-Purchases"]`
    },
    content: {
      title: 'Покупки у компании',
      description: 'Выбирает режим покупок. Доступно при отметке «Покупатель».'
    }
  },
  {
    attachTo: {
      element: `${modalSelector} [data-tour-id="CompanyOrders-Filter-Status-2"]`
    },
    content: {
      title: 'Статус',
      description: 'Фильтрует по выбранным статусам поставки.'
    }
  },
  {
    attachTo: {
      element: `${modalSelector} [data-tour-id="CompanyOrders-Column-Element-1"]`
    },
    content: {
      title: '№',
      description: 'Порядковый номер строки в таблице.'
    }
  },
  {
    attachTo: {
      element: `${modalSelector} [data-tour-id="CompanyOrders-Column-NomerZakaza-2"]`
    },
    content: {
      title: 'Номер заказа',
      description: 'Номер заказа.'
    }
  },
  {
    attachTo: {
      element: `${modalSelector} [data-tour-id="CompanyOrders-Column-PlaniruemayaDataPrihoda-3"]`
    },
    content: {
      title: 'Планируемая дата прихода',
      description: 'Дата, на которую запланирован приход поставки.'
    }
  },
  {
    attachTo: {
      element: `${modalSelector} [data-tour-id="CompanyOrders-Column-DataZakaza-4"]`
    },
    content: {
      title: 'Дата заказа',
      description: 'Дата создания заказа.'
    }
  },
  {
    attachTo: {
      element: `${modalSelector} [data-tour-id="CompanyOrders-Column-SummaRub-5"]`
    },
    content: {
      title: 'Сумма, руб',
      description: 'Сумма поставки в рублях.'
    }
  },
  {
    attachTo: {
      element: `${modalSelector} [data-tour-id="CompanyOrders-Column-Schet-6"]`
    },
    content: {
      title: 'Счёт',
      description: 'Номер счёта по поставке.'
    }
  },
  {
    attachTo: {
      element: `${modalSelector} [data-tour-id="CompanyOrders-Column-KolVoPozicii-7"]`
    },
    content: {
      title: 'Кол-во позиций',
      description: 'Количество строк в поставке.'
    }
  },
  {
    attachTo: {
      element: `${modalSelector} [data-tour-id="CompanyOrders-Column-Primechanie-8"]`
    },
    content: {
      title: 'Примечание',
      description: 'Описание поставки или служебное примечание к ней.'
    }
  },
  {
    attachTo: {
      element: `${modalSelector} [data-tour-id="CompanyOrders-Column-Status-9"]`
    },
    content: {
      title: 'Статус',
      description: 'Текущее состояние поставки.'
    }
  },
  {
    attachTo: {
      element: `${modalSelector} [data-tour-id="CompanyOrders-Filter-PoiskPoNomeruSchetaIZakaza-3"]`
    },
    content: {
      title: 'Поиск по номеру счёта и заказа',
      description:
        'Поиск по номеру заказа. Номер счёта проверяется среди найденных поставок.'
    }
  },
  {
    attachTo: {
      element: `${modalSelector} [data-tour-id="ModalCompany-ArchiveDelivery"]`
    },
    content: {
      title: 'Архив поставки',
      description:
        'Открывает подтверждение переноса выбранной поставки в архив.'
    }
  },
  {
    attachTo: {
      element: `${modalSelector} [data-tour-id="SelectAttachment-Title"]`
    },
    content: {
      title: 'Поставляемые позиции',
      description: 'Разворачивает таблицу позиций, которые поставляет компания.'
    }
  },
  {
    attachTo: {
      element: `${modalSelector} [data-tour-id="SelectAttachment-Category"]`
    },
    content: {
      title: 'Категория позиций',
      description: 'Фильтрует по категории поставляемых позиций.'
    }
  },
  {
    attachTo: {
      element: `${modalSelector} [data-tour-id="SelectAttachment-Number"]`
    },
    content: {
      title: '№',
      description: 'Порядковый номер строки в таблице.'
    }
  },
  {
    attachTo: {
      element: `${modalSelector} [data-tour-id="SelectAttachment-Name"]`
    },
    content: {
      title: 'Наименование',
      description: 'Название поставляемой позиции.'
    }
  },
  {
    attachTo: {
      element: `${modalSelector} [data-tour-id="SelectAttachment-Search"]`
    },
    content: {
      title: 'Поиск поставляемых позиций',
      description:
        'Поиск по наименованию позиции. Для материалов также учитываются альтернативные названия.'
    }
  },
  {
    attachTo: {
      element: `${modalSelector} [data-tour-id="SelectAttachment-Add"]`
    },
    content: {
      title: 'Добавить из базы',
      description:
        'Открывает выбор категории и позиций для привязки к компании.'
    }
  },
  {
    attachTo: {
      element: `${modalSelector} [data-tour-id="ModalCompany-Close"]`
    },
    content: {
      title: 'Отменить',
      description: 'Закрывает карточку компании.'
    }
  },
  {
    attachTo: {
      element: `${modalSelector} [data-tour-id="ModalCompany-Button-Pechat-4"]`
    },
    content: {
      title: 'Печать',
      description: tourActionDescriptions.printDirectly
    }
  },
  {
    attachTo: {
      element: `${modalSelector} [data-tour-id="ModalCompany-ExcelExport"]`
    },
    content: {
      title: 'Экспорт в Excel',
      description: tourActionDescriptions.exportWithColumns
    }
  },
  {
    attachTo: {
      element: `${modalSelector} [data-tour-id="ModalCompany-Edit"]`
    },
    content: {
      title: 'Редактировать',
      description: 'Открывает поля карточки для изменения.'
    }
  },
  {
    attachTo: {
      element: `${modalSelector} [data-tour-id="ModalCompany-CancelEdit"]`
    },
    content: {
      title: 'Отменить редактирование',
      description: 'Отменяет изменения в форме.'
    }
  },
  {
    attachTo: {
      element: `${modalSelector} [data-tour-id="ModalCompany-Save"]`
    },
    content: {
      title: 'Сохранить',
      description:
        'Сохраняет реквизиты, контакты, вложения и связанные позиции компании.'
    }
  },
  {
    attachTo: {
      element: `${modalSelector} [data-tour-id="ModalCompany-Archive"]`
    },
    content: {
      title: 'Архив компании',
      description: 'Открывает подтверждение переноса компании в архив.'
    }
  }
];
