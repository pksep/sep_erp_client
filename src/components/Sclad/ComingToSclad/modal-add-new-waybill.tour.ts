import type { TourStep } from '@/stores/onboarding';

/**
 * @title Создать приход
 * @type Modal
 */
export const modalAddNewWaybillTour: TourStep[] = [
  {
    attachTo: {
      element: '[data-tour-id="ModalAddNewWaybill-Main"]'
    },
    content: {
      title: 'Создать приход',
      description:
        'Выберите позиции от поставщика или производства, добавьте их в накладную и укажите принимаемое количество. Кнопка «Создать» оформляет приход на склад.'
    }
  },
  {
    attachTo: {
      element:
        '[data-tour-id="ModalAddNewWaybill-Main"] [data-tour-id="ModalAddNewWaybill-Source"]'
    },
    content: {
      title: 'Источник прихода',
      description:
        'Направление производства, от которого оформляется приход: металлообработка или сборка.'
    }
  },
  {
    attachTo: {
      element:
        '[data-tour-id="ModalAddNewWaybill-Main"] [data-tour-id="ModalAddNewWaybill-Filter-Postavschik-1"]'
    },
    content: {
      title: 'Поставщик',
      description:
        'Открывает список компаний для выбора поставщика, от которого принимаются позиции.'
    }
  },
  {
    attachTo: {
      element:
        '[data-tour-id="ModalAddNewWaybill-Main"] [data-tour-id="ModalAddNewWaybill-Orders"]'
    },
    content: {
      title: 'Заказы поставщика',
      description:
        'Выберите заказ поставщика, чтобы увидеть его позиции для прихода.'
    }
  },
  {
    attachTo: {
      element:
        '[data-tour-id="ModalAddNewWaybill-Main"] [data-tour-id="DeliveriesByCompanyTable-Filter-PoiskPoNomeruZakazaIMaterialu-1"]'
    },
    content: {
      title: 'Поиск по номеру заказа и материалу',
      description: 'Поиск по номеру заказа поставщика и наименованию материала.'
    }
  },
  {
    attachTo: {
      element:
        '[data-tour-id="ModalAddNewWaybill-Main"] [data-tour-id="DeliveriesByCompanyTable-Column-Stolbec1-1"]'
    },
    content: {
      title: 'Выбор заказа',
      description:
        'Отметьте заказ поставщика, позиции которого нужно принять на склад.'
    }
  },
  {
    attachTo: {
      element:
        '[data-tour-id="ModalAddNewWaybill-Main"] [data-tour-id="DeliveriesByCompanyTable-Column-Zakaza-2"]'
    },
    content: {
      title: '№ Заказа',
      description:
        'Номер заказа поставщика. Выберите заказ, чтобы работать с его позициями.'
    }
  },
  {
    attachTo: {
      element:
        '[data-tour-id="ModalAddNewWaybill-Main"] [data-tour-id="DeliveriesByCompanyTable-Column-DataSozdaniya-3"]'
    },
    content: {
      title: 'Дата создания',
      description: 'Дата создания заказа поставщика.'
    }
  },
  {
    attachTo: {
      element:
        '[data-tour-id="ModalAddNewWaybill-Main"] [data-tour-id="DeliveriesByCompanyTable-Column-SchetaIData-4"]'
    },
    content: {
      title: '№ счёта и дата',
      description: 'Номер и дата счёта поставщика по заказу.'
    }
  },
  {
    attachTo: {
      element:
        '[data-tour-id="ModalAddNewWaybill-Main"] [data-tour-id="DeliveriesByCompanyTable-Column-SummaRub-5"]'
    },
    content: {
      title: 'Сумма, руб',
      description: 'Общая сумма заказа поставщика в рублях.'
    }
  },
  {
    attachTo: {
      element:
        '[data-tour-id="ModalAddNewWaybill-Main"] [data-tour-id="DeliveriesByCompanyTable-Column-PlaniruemayaDataPrihoda-6"]'
    },
    content: {
      title: 'Планируемая дата прихода',
      description: 'Ожидаемая дата поступления позиций по заказу поставщика.'
    }
  },
  {
    attachTo: {
      element:
        '[data-tour-id="ModalAddNewWaybill-Main"] [data-tour-id="DeliveriesByCompanyTable-Column-Status-7"]'
    },
    content: {
      title: 'Статус',
      description: 'Текущее состояние заказа поставщика.'
    }
  },
  {
    attachTo: {
      element:
        '[data-tour-id="ModalAddNewWaybill-Main"] [data-tour-id="ModalAddNewWaybill-Category"]'
    },
    content: {
      title: 'Категория позиций',
      description: 'Фильтрует по категории закупленных позиций.'
    }
  },
  {
    attachTo: {
      element:
        '[data-tour-id="ModalAddNewWaybill-Main"] [data-tour-id="ModalAddNewWaybill-Direction"]'
    },
    content: {
      title: 'Направление материалов',
      description: 'Фильтрует по направлению материалов.'
    }
  },
  {
    attachTo: {
      element:
        '[data-tour-id="ModalAddNewWaybill-Main"] [data-tour-id="ModalAddNewWaybill-Filter-AvailableComing"]'
    },
    content: {
      title: 'Доступные на приход',
      description:
        'Фильтрует по наличию количества, доступного к приходу по отметкам производства. Красная рамка означает, что такие позиции есть в списке, в том числе на других страницах. Переключение «Все» возвращает полный список.'
    }
  },
  {
    attachTo: {
      element:
        '[data-tour-id="ModalAddNewWaybill-Main"] [data-tour-id="ComingTable-Filter-PoiskPoOboznacheniyuINaimenovaniyu-1"]'
    },
    content: {
      title: 'Поиск по обозначению и наименованию',
      description: 'Поиск по обозначению и наименованию сущности.'
    }
  },
  {
    attachTo: {
      element:
        '[data-tour-id="ModalAddNewWaybill-Main"] [data-tour-id="ComingTable-Column-Stolbec1-1"]'
    },
    content: {
      title: 'Выбор позиций',
      description: 'Отметьте позиции для добавления в приходную накладную.'
    }
  },
  {
    attachTo: {
      element:
        '[data-tour-id="ModalAddNewWaybill-Main"] [data-tour-id="ComingTable-Column-Stolbec2-2"]'
    },
    content: {
      title: 'Меню действий',
      description:
        'В меню по троеточию доступны: «Список заказов» и «Операции».'
    }
  },
  {
    attachTo: {
      element:
        '[data-tour-id="ModalAddNewWaybill-Main"] [data-tour-id="ComingTable-Column-Oboznachenie-3"]'
    },
    content: {
      title: 'Обозначение',
      description: 'Обозначение сущности.'
    }
  },
  {
    attachTo: {
      element:
        '[data-tour-id="ModalAddNewWaybill-Main"] [data-tour-id="ComingTable-Column-Izobrazhenie-4"]'
    },
    content: {
      title: 'Изображение',
      description: 'Изображение позиции для прихода на склад.'
    }
  },
  {
    attachTo: {
      element:
        '[data-tour-id="ModalAddNewWaybill-Main"] [data-tour-id="ComingTable-Column-Naimenovanie-5"]'
    },
    content: {
      title: 'Наименование',
      description: 'Название позиции для прихода на склад.'
    }
  },
  {
    attachTo: {
      element:
        '[data-tour-id="ModalAddNewWaybill-Main"] [data-tour-id="ComingTable-Column-Tip-6"]'
    },
    content: {
      title: 'Тип',
      description: 'Категория позиции для прихода на склад.'
    }
  },
  {
    attachTo: {
      element:
        '[data-tour-id="ModalAddNewWaybill-Main"] [data-tour-id="ComingTable-Column-Zakazano-7"]'
    },
    content: {
      title: 'Заказано',
      description: 'Количество позиции, заказанное складом у производства.'
    }
  },
  {
    attachTo: {
      element:
        '[data-tour-id="ModalAddNewWaybill-Main"] [data-tour-id="ComingTable-Column-KolVoNaPrihod-8"]'
    },
    content: {
      title: 'Кол-во на приход',
      description:
        'Количество позиции, которое будет принято на склад по создаваемой накладной.'
    }
  },
  {
    attachTo: {
      element:
        '[data-tour-id="ModalAddNewWaybill-Main"] [data-tour-id="ComingTable-Column-MaksDostupnoePoOtmetkam-9"]'
    },
    content: {
      title: 'Макс. доступное по отметкам',
      description:
        'Максимальное количество, доступное к приходу по отметкам выполнения производственных операций.'
    }
  },
  {
    attachTo: {
      element:
        '[data-tour-id="ModalAddNewWaybill-Main"] [data-tour-id="ComingTable-Column-ProcentGotovnosti-10"]'
    },
    content: {
      title: 'Процент готовности',
      description: 'Готовность позиции по производственным операциям.'
    }
  },
  {
    attachTo: {
      element:
        '[data-tour-id="ModalAddNewWaybill-Main"] [data-tour-id="ComingTable-Column-RequiredDate-11"]'
    },
    content: {
      title: 'Дата требуемой готовности',
      description:
        'Дата и время требуемой готовности последней производственной операции. По умолчанию при открытии окна и сбросе фильтров применяется сортировка по возрастанию: заполненные даты идут от ранних к поздним, затем позиции без даты. Значок в заголовке позволяет менять направление или отключать сортировку по дате. Сортировка применяется ко всей выборке до пагинации.'
    }
  },
  {
    attachTo: {
      element:
        '[data-tour-id="ModalAddNewWaybill-Main"] [data-tour-id="ComingTable-Column-ProductionDelay-12"]'
    },
    content: {
      title: 'Просрочка изготовления',
      description:
        'Просрочка изготовления в часах. Отрицательные значения выделены красным, нулевые и положительные — зелёным.'
    }
  },
  {
    attachTo: {
      element:
        '[data-tour-id="ModalAddNewWaybill-Main"] [data-tour-id="ComingProviderTable-Filter-PoiskPoNaimenovaniyu-1"]'
    },
    content: {
      title: 'Поиск по наименованию',
      description: 'Поиск по наименованию позиции поставщика.'
    }
  },
  {
    attachTo: {
      element:
        '[data-tour-id="ModalAddNewWaybill-Main"] [data-tour-id="ComingProviderTable-Column-Stolbec1-1"]'
    },
    content: {
      title: 'Выбор позиций',
      description: 'Отметьте позиции для добавления в приходную накладную.'
    }
  },
  {
    attachTo: {
      element:
        '[data-tour-id="ModalAddNewWaybill-Main"] [data-tour-id="ComingProviderTable-Column-Naimenovanie-2"]'
    },
    content: {
      title: 'Наименование',
      description: 'Название позиции для прихода на склад.'
    }
  },
  {
    attachTo: {
      element:
        '[data-tour-id="ModalAddNewWaybill-Main"] [data-tour-id="ComingProviderTable-Column-Izobrazhenie-3"]'
    },
    content: {
      title: 'Изображение',
      description: 'Изображение позиции для прихода на склад.'
    }
  },
  {
    attachTo: {
      element:
        '[data-tour-id="ModalAddNewWaybill-Main"] [data-tour-id="ComingProviderTable-Column-Ei-4"]'
    },
    content: {
      title: 'ЕИ',
      description: 'Единица измерения количества позиции.'
    }
  },
  {
    attachTo: {
      element:
        '[data-tour-id="ModalAddNewWaybill-Main"] [data-tour-id="ComingProviderTable-Column-KolVoVZakaze-5"]'
    },
    content: {
      title: 'Кол-во в заказе',
      description: 'Количество позиции в заказе поставщика.'
    }
  },
  {
    attachTo: {
      element:
        '[data-tour-id="ModalAddNewWaybill-Main"] [data-tour-id="ComingProviderTable-Column-KolVoDostupn-6"]'
    },
    content: {
      title: 'Кол-во, доступн...',
      description: 'Количество позиции, доступное для оформления прихода.'
    }
  },
  {
    attachTo: {
      element:
        '[data-tour-id="ModalAddNewWaybill-Main"] [data-tour-id="ComingProviderTable-Column-SummaRub-7"]'
    },
    content: {
      title: 'Сумма, руб',
      description: 'Стоимость позиции поставки в рублях.'
    }
  },
  {
    attachTo: {
      element:
        '[data-tour-id="ModalAddNewWaybill-Main"] [data-tour-id="ComingProviderTable-Column-Primechanie-8"]'
    },
    content: {
      title: 'Примечание',
      description: 'Пояснения к позиции поставки.'
    }
  },
  {
    attachTo: {
      element:
        '[data-tour-id="ModalAddNewWaybill-Main"] [data-tour-id="ModalAddNewWaybill-Button-Dobavit-1"]'
    },
    content: {
      title: 'Добавить',
      description:
        'Переносит отмеченные позиции в таблицу «Выбранные позиции», где можно указать количество на приход.'
    }
  },
  {
    attachTo: {
      element:
        '[data-tour-id="ModalAddNewWaybill-Main"] [data-tour-id="ComingSelectedTable-Column-Oboznachenie-1"]'
    },
    content: {
      title: 'Обозначение',
      description: 'Обозначение сущности.'
    }
  },
  {
    attachTo: {
      element:
        '[data-tour-id="ModalAddNewWaybill-Main"] [data-tour-id="ComingSelectedTable-Column-Naimenovanie-2"]'
    },
    content: {
      title: 'Наименование',
      description: 'Название позиции для прихода на склад.'
    }
  },
  {
    attachTo: {
      element:
        '[data-tour-id="ModalAddNewWaybill-Main"] [data-tour-id="ComingSelectedTable-Column-KolVoNaPrihod-3"]'
    },
    content: {
      title: 'Кол-во на приход',
      description:
        'Количество позиции, которое будет принято на склад по создаваемой накладной.'
    }
  },
  {
    attachTo: {
      element:
        '[data-tour-id="ModalAddNewWaybill-Main"] [data-tour-id="ComingSelectedTable-Column-MaksDostupnoePoOtmetkam-4"]'
    },
    content: {
      title: 'Макс. доступное по отметкам',
      description:
        'Максимальное количество, доступное к приходу по отметкам выполнения производственных операций.'
    }
  },
  {
    attachTo: {
      element:
        '[data-tour-id="ModalAddNewWaybill-Main"] [data-tour-id="ComingSelectedTable-Column-RequiredDate-5"]'
    },
    content: {
      title: 'Дата требуемой готовности',
      description:
        'Дата и время требуемой готовности последней производственной операции выбранной позиции.'
    }
  },
  {
    attachTo: {
      element:
        '[data-tour-id="ModalAddNewWaybill-Main"] [data-tour-id="ComingSelectedTable-Column-ProductionDelay-6"]'
    },
    content: {
      title: 'Просрочка изготовления',
      description:
        'Просрочка изготовления выбранной позиции в часах. Отрицательные значения выделены красным, нулевые и положительные — зелёным.'
    }
  },
  {
    attachTo: {
      element:
        '[data-tour-id="ModalAddNewWaybill-Main"] [data-tour-id="ComingSelectedTable-Column-Stolbec6-6"]'
    },
    content: {
      title: 'Удаление позиции',
      description: 'Убирает строку из списка позиций создаваемой накладной.'
    }
  },
  {
    attachTo: {
      element:
        '[data-tour-id="ModalAddNewWaybill-Main"] [data-tour-id="ComingProviderSelectedTable-Column-Naimenovanie-1"]'
    },
    content: {
      title: 'Наименование',
      description: 'Название позиции для прихода на склад.'
    }
  },
  {
    attachTo: {
      element:
        '[data-tour-id="ModalAddNewWaybill-Main"] [data-tour-id="ComingProviderSelectedTable-Column-Tip-2"]'
    },
    content: {
      title: 'Тип',
      description: 'Категория позиции для прихода на склад.'
    }
  },
  {
    attachTo: {
      element:
        '[data-tour-id="ModalAddNewWaybill-Main"] [data-tour-id="ComingProviderSelectedTable-Column-Ei-3"]'
    },
    content: {
      title: 'ЕИ',
      description: 'Единица измерения количества позиции.'
    }
  },
  {
    attachTo: {
      element:
        '[data-tour-id="ModalAddNewWaybill-Main"] [data-tour-id="ComingProviderSelectedTable-Column-KolVoVZakaze-4"]'
    },
    content: {
      title: 'Кол-во в заказе',
      description: 'Количество позиции в заказе поставщика.'
    }
  },
  {
    attachTo: {
      element:
        '[data-tour-id="ModalAddNewWaybill-Main"] [data-tour-id="ComingProviderSelectedTable-Column-KolVoNaPrihod-5"]'
    },
    content: {
      title: 'Кол-во на приход',
      description:
        'Количество позиции, которое будет принято на склад по создаваемой накладной.'
    }
  },
  {
    attachTo: {
      element:
        '[data-tour-id="ModalAddNewWaybill-Main"] [data-tour-id="ComingProviderSelectedTable-Column-SummaRub-6"]'
    },
    content: {
      title: 'Сумма, руб',
      description: 'Стоимость позиции поставки в рублях.'
    }
  },
  {
    attachTo: {
      element:
        '[data-tour-id="ModalAddNewWaybill-Main"] [data-tour-id="ComingProviderSelectedTable-Column-Primechanie-7"]'
    },
    content: {
      title: 'Примечание',
      description: 'Пояснения к позиции поставки.'
    }
  },
  {
    attachTo: {
      element:
        '[data-tour-id="ModalAddNewWaybill-Main"] [data-tour-id="ComingProviderSelectedTable-Column-Stolbec8-8"]'
    },
    content: {
      title: 'Удаление позиции',
      description: 'Убирает строку из списка позиций создаваемой накладной.'
    }
  },
  {
    attachTo: {
      element:
        '[data-tour-id="ModalAddNewWaybill-Main"] [data-tour-id="ComingProviderSelectedTable-Field-VveditePrimechanie-1"]'
    },
    content: {
      title: 'Введите примечание',
      description: 'Добавьте пояснения к выбранной позиции прихода.'
    }
  },
  {
    attachTo: {
      element:
        '[data-tour-id="ModalAddNewWaybill-Main"] [data-tour-id="WaybillTemplateModal-Documents"]'
    },
    content: {
      title: 'Медиа файлы',
      description:
        'Документы, прикреплённые к накладной. Можно добавить файлы с компьютера или из библиотеки.'
    }
  },
  {
    attachTo: {
      element:
        '[data-tour-id="ModalAddNewWaybill-Main"] [data-tour-id="AttachFileComponent-Preview"]'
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
        '[data-tour-id="ModalAddNewWaybill-Main"] [data-tour-id="TableDocument-Column-Element-1"]'
    },
    content: {
      title: '№',
      description: 'Порядковый номер прикреплённого файла.'
    }
  },
  {
    attachTo: {
      element:
        '[data-tour-id="ModalAddNewWaybill-Main"] [data-tour-id="TableDocument-Column-Faily-2"]'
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
        '[data-tour-id="ModalAddNewWaybill-Main"] [data-tour-id="TableDocument-Column-Stolbec3-3"]'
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
        '[data-tour-id="ModalAddNewWaybill-Main"] [data-tour-id="TableDocument-Button-Pechat-1"]'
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
        '[data-tour-id="ModalAddNewWaybill-Main"] [data-tour-id="TableDocument-Button-Udalit-2"]'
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
        '[data-tour-id="ModalAddNewWaybill-Main"] [data-tour-id="AttachFileComponent-DragAndDrop"]'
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
        '[data-tour-id="ModalAddNewWaybill-Main"] [data-tour-id="AttachFileComponent-Button-DobavitIzBazy-1"]'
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
        '[data-tour-id="ModalAddNewWaybill-Main"] [data-tour-id="WaybillTemplateModal-Field-Pole1-1"]'
    },
    content: {
      title: 'Описание/Примечание',
      description:
        'Пояснения к накладной. Для сохранения изменений воспользуйтесь кнопкой внизу окна.'
    }
  },
  {
    attachTo: {
      element:
        '[data-tour-id="ModalAddNewWaybill-Main"] [data-tour-id="ModalAddNewWaybill-Button-Otmenit-2"]'
    },
    content: {
      title: 'Отменить',
      description: 'Закрывает форму без создания прихода.'
    }
  },
  {
    attachTo: {
      element:
        '[data-tour-id="ModalAddNewWaybill-Main"] [data-tour-id="ModalAddNewWaybill-Button-Sozdat-3"]'
    },
    content: {
      title: 'Создать',
      description:
        'Создаёт приходную накладную и принимает выбранные позиции на склад в указанном количестве. Доступно после добавления позиций и при наличии права на создание прихода.'
    }
  }
];
