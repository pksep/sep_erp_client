import type { TourStep } from '@/stores/onboarding';

/**
 * @title Создание заказа поставщика
 * @type Modal
 */
export const modalAddProviderOrderSupplyTour: TourStep[] = [
  {
    attachTo: {
      element: '[data-tour-id="ModalAddProviderOrderSupply-Main"]'
    },
    content: {
      title: 'Создание заказа поставщика',
      description:
        'Позволяет создать заказ поставщика на закупку выбранных сущностей с указанием количества, стоимости и планируемых сроков поставки.'
    }
  },
  {
    attachTo: {
      element:
        '[data-tour-id="ModalAddProviderOrderSupply-Main"] [data-tour-id="ModalAddProviderOrderSupply-Field-Pole1-1"]'
    },
    content: {
      title: '№ счёта',
      description: 'Номер счёта поставщика для этого заказа.'
    }
  },
  {
    attachTo: {
      element:
        '[data-tour-id="ModalAddProviderOrderSupply-Main"] [data-tour-id="ModalAddProviderOrderSupply-Sum"]'
    },
    content: {
      title: 'Сумма счёта с НДС, руб',
      description: 'Сумма всех выбранных позиций с учётом НДС.'
    }
  },
  {
    attachTo: {
      element:
        '[data-tour-id="ModalAddProviderOrderSupply-Main"] [data-tour-id="ModalAddProviderOrderSupply-Nds"]'
    },
    content: {
      title: 'НДС %',
      description: 'Ставка НДС по счёту поставщика в процентах.'
    }
  },
  {
    attachTo: {
      element:
        '[data-tour-id="ModalAddProviderOrderSupply-Main"] [data-tour-id="ModalAddProviderOrderSupply-PlannedDate"]'
    },
    content: {
      title: 'Планируемая дата прихода',
      description:
        'Укажите ожидаемую дату поставки. Она используется как начальная дата прихода при добавлении позиций.'
    }
  },
  {
    attachTo: {
      element:
        '[data-tour-id="ModalAddProviderOrderSupply-Main"] [data-tour-id="ModalAddProviderOrderSupply-Filter-Postavschik-1"]'
    },
    content: {
      title: 'Поставщик',
      description:
        'Открывает список поставщиков для выбора компании, у которой оформляется заказ.'
    }
  },
  {
    attachTo: {
      element:
        '[data-tour-id="ModalAddProviderOrderSupply-Main"] [data-tour-id="RecourcesRepresintation-TypesEntity"]'
    },
    content: {
      title: 'Категория позиций',
      description: 'Фильтрует по категории закупаемых сущностей.'
    }
  },
  {
    attachTo: {
      element:
        '[data-tour-id="ModalAddProviderOrderSupply-Main"] [data-tour-id="RecourcesRepresintation-MaterialTypes"]'
    },
    content: {
      title: 'Направление материалов',
      description: 'Фильтрует по направлению материалов.'
    }
  },
  {
    attachTo: {
      element:
        '[data-tour-id="ModalAddProviderOrderSupply-Main"] [data-tour-id="RecourcesRepresintation-InstrumentTypes"]'
    },
    content: {
      title: 'Категория инструмента',
      description: 'Фильтрует по категории инструмента.'
    }
  },
  {
    attachTo: {
      element:
        '[data-tour-id="ModalAddProviderOrderSupply-Main"] [data-tour-id="RecourcesTables-Type"] [data-tour-id="RecourcesTable-Filter-Filtr1-1"]'
    },
    content: {
      title: 'Поиск: тип',
      description: 'Поиск по наименованию типа.'
    }
  },
  {
    attachTo: {
      element:
        '[data-tour-id="ModalAddProviderOrderSupply-Main"] [data-tour-id="RecourcesTables-Type"] [data-tour-id="RecourcesTable-Column-Stolbec1-1"]'
    },
    content: {
      title: 'Тип',
      description: 'Фильтрует по типу закупаемой позиции.'
    }
  },
  {
    attachTo: {
      element:
        '[data-tour-id="ModalAddProviderOrderSupply-Main"] [data-tour-id="RecourcesTables-Subtype"] [data-tour-id="RecourcesTable-Filter-Filtr1-1"]'
    },
    content: {
      title: 'Поиск: подтип',
      description: 'Поиск по наименованию подтипа.'
    }
  },
  {
    attachTo: {
      element:
        '[data-tour-id="ModalAddProviderOrderSupply-Main"] [data-tour-id="RecourcesTables-Subtype"] [data-tour-id="RecourcesTable-Column-Stolbec1-1"]'
    },
    content: {
      title: 'Подтип',
      description: 'Фильтрует по подтипу выбранного типа.'
    }
  },
  {
    attachTo: {
      element:
        '[data-tour-id="ModalAddProviderOrderSupply-Main"] [data-tour-id="RecourcesTable-MaterialCounts"]'
    },
    content: {
      title: 'Количество материалов',
      description:
        'Зелёным — всего материалов, красным — с дефицитом на складе.'
    }
  },
  {
    attachTo: {
      element:
        '[data-tour-id="ModalAddProviderOrderSupply-Main"] [data-tour-id="RecourcesTables-Entity"] [data-tour-id="RecourcesTable-Filter-Filtr1-1"]'
    },
    content: {
      title: 'Поиск: наименование',
      description: 'Поиск по наименованию закупаемой позиции.'
    }
  },
  {
    attachTo: {
      element:
        '[data-tour-id="ModalAddProviderOrderSupply-Main"] [data-tour-id="RecourcesTables-Entity"] [data-tour-id="RecourcesTable-Column-Stolbec1-1"]'
    },
    content: {
      title: 'Наименование',
      description:
        'Список доступных позиций выбранного типа и подтипа. Нажмите строку и затем «Выбрать», чтобы добавить позицию в заказ.'
    }
  },
  {
    attachTo: {
      element:
        '[data-tour-id="ModalAddProviderOrderSupply-Main"] [data-tour-id="ModalAddProviderOrderSupply-Button-Vybrat-1"]'
    },
    content: {
      title: 'Выбрать',
      description:
        'Добавляет отмеченную в справочнике позицию в таблицу «Выбранные позиции».'
    }
  },
  {
    attachTo: {
      element:
        '[data-tour-id="ModalAddProviderOrderSupply-Main"] [data-tour-id="DeliveryChoosedTable-Column-Naimenovanie-1"]'
    },
    content: {
      title: 'Наименование',
      description: 'Название закупаемой позиции.'
    }
  },
  {
    attachTo: {
      element:
        '[data-tour-id="ModalAddProviderOrderSupply-Main"] [data-tour-id="DeliveryChoosedTable-Column-Tip-2"]'
    },
    content: {
      title: 'Тип',
      description: 'Категория закупаемой сущности.'
    }
  },
  {
    attachTo: {
      element:
        '[data-tour-id="ModalAddProviderOrderSupply-Main"] [data-tour-id="DeliveryChoosedTable-Column-Ei-3"]'
    },
    content: {
      title: 'ЕИ',
      description:
        'Единица измерения, в которой заказывается позиция. Выберите подходящую единицу из доступных.'
    }
  },
  {
    attachTo: {
      element:
        '[data-tour-id="ModalAddProviderOrderSupply-Main"] [data-tour-id="DeliveryChoosedTable-Column-KolVo-4"]'
    },
    content: {
      title: 'Кол-во',
      description:
        'Укажите заказываемое количество в выбранной единице измерения.'
    }
  },
  {
    attachTo: {
      element:
        '[data-tour-id="ModalAddProviderOrderSupply-Main"] [data-tour-id="DeliveryChoosedTable-Column-SummaRub-5"]'
    },
    content: {
      title: 'Сумма, руб',
      description:
        'Для материала подставляется цена поставщика, умноженная на количество. Сумму позиции можно изменить вручную.'
    }
  },
  {
    attachTo: {
      element:
        '[data-tour-id="ModalAddProviderOrderSupply-Main"] [data-tour-id="DeliveryChoosedTable-Column-PlaniruemayaDataPrihoda-6"]'
    },
    content: {
      title: 'Планируемая дата прихода',
      description:
        'Ожидаемая дата поставки этой позиции. Её можно изменить отдельно от общей даты заказа.'
    }
  },
  {
    attachTo: {
      element:
        '[data-tour-id="ModalAddProviderOrderSupply-Main"] [data-tour-id="DeliveryChoosedTable-Column-Primechanie-7"]'
    },
    content: {
      title: 'Примечание',
      description: 'Добавьте пояснения к поставке этой позиции.'
    }
  },
  {
    attachTo: {
      element:
        '[data-tour-id="ModalAddProviderOrderSupply-Main"] [data-tour-id="DeliveryChoosedTable-Column-Stolbec8-8"]'
    },
    content: {
      title: 'Удаление позиции',
      description: 'Убирает позицию из создаваемого заказа поставщика.'
    }
  },
  {
    attachTo: {
      element:
        '[data-tour-id="ModalAddProviderOrderSupply-Main"] [data-tour-id="TemplateItemModal-Documents"]'
    },
    content: {
      title: 'Медиа файлы',
      description:
        'Изображения, документы и другие вложения, связанные с сущностью.'
    }
  },
  {
    attachTo: {
      element:
        '[data-tour-id="ModalAddProviderOrderSupply-Main"] [data-tour-id="AttachFileComponent-Preview"]'
    },
    content: {
      title: 'Предпросмотр файлов',
      description:
        'Позволяет просмотреть прикреплённые файлы. Нажмите строку в таблице, чтобы перейти к её файлу в области просмотра.'
    }
  },
  {
    attachTo: {
      element:
        '[data-tour-id="ModalAddProviderOrderSupply-Main"] [data-tour-id="TableDocument-Column-Element-1"]'
    },
    content: {
      title: '№',
      description: 'Порядковый номер прикреплённого файла.'
    }
  },
  {
    attachTo: {
      element:
        '[data-tour-id="ModalAddProviderOrderSupply-Main"] [data-tour-id="TableDocument-Column-Faily-2"]'
    },
    content: {
      title: 'Файлы',
      description:
        'Названия прикреплённых документов. Нажмите название или дважды нажмите строку, чтобы открыть карточку файла.'
    }
  },
  {
    attachTo: {
      element:
        '[data-tour-id="ModalAddProviderOrderSupply-Main"] [data-tour-id="TableDocument-Column-Stolbec3-3"]'
    },
    content: {
      title: 'Выбор файлов',
      description:
        'Отметьте файлы для печати или открепления. Флажок в заголовке выбирает все доступные файлы.'
    }
  },
  {
    attachTo: {
      element:
        '[data-tour-id="ModalAddProviderOrderSupply-Main"] [data-tour-id="TableDocument-Button-Pechat-1"]'
    },
    content: {
      title: 'Печать файлов',
      description:
        'Печатает отмеченные файлы. Для печати доступны изображения и PDF.'
    }
  },
  {
    attachTo: {
      element:
        '[data-tour-id="ModalAddProviderOrderSupply-Main"] [data-tour-id="TableDocument-Button-Udalit-2"]'
    },
    content: {
      title: 'В архив',
      description:
        'Убирает отмеченные файлы из списка прикреплённых документов.'
    }
  },
  {
    attachTo: {
      element:
        '[data-tour-id="ModalAddProviderOrderSupply-Main"] [data-tour-id="AttachFileComponent-DragAndDrop"]'
    },
    content: {
      title: 'Загрузка файлов',
      description:
        'Перетащите файлы в эту область или выберите их на компьютере, чтобы прикрепить к документу. Доступно при редактировании.'
    }
  },
  {
    attachTo: {
      element:
        '[data-tour-id="ModalAddProviderOrderSupply-Main"] [data-tour-id="AttachFileComponent-Button-DobavitIzBazy-1"]'
    },
    content: {
      title: 'Добавить из базы',
      description:
        'Открывает библиотеку документов для выбора и прикрепления существующих файлов. Доступно при редактировании.'
    }
  },
  {
    attachTo: {
      element:
        '[data-tour-id="ModalAddProviderOrderSupply-Main"] [data-tour-id="TemplateItemModal-Description"]'
    },
    content: {
      title: 'Описание/Примечание',
      description: 'Описание заказа поставщика или служебное примечание к нему.'
    }
  },
  {
    attachTo: {
      element:
        '[data-tour-id="ModalAddProviderOrderSupply-Main"] [data-tour-id="TemplateItemModal-Cancel"]'
    },
    content: {
      title: 'Отменить',
      description: 'Закрывает форму без создания заказа поставщика.'
    }
  },
  {
    attachTo: {
      element:
        '[data-tour-id="ModalAddProviderOrderSupply-Main"] [data-tour-id="TemplateItemModal-Save"]'
    },
    content: {
      title: 'Сохранить',
      description:
        'Создаёт заказ поставщика с указанными реквизитами, позициями и вложениями. Требуется выбрать поставщика и добавить хотя бы одну позицию.'
    }
  },
  {
    attachTo: {
      element:
        '[data-tour-id="ModalAddProviderOrderSupply-Main"] [data-tour-id="TemplateItemModal-Print"]'
    },
    content: {
      title: 'Печать',
      description: 'Печать в этой форме пока недоступна.'
    }
  }
];
