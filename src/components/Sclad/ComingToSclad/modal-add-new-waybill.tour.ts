import tourActionDescriptions from '@/extensions/tour-action-descriptions.json';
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
        'Позволяет создать приходную накладную и принять выбранные сущности на склад в указанном количестве.'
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
        'Открывает список компаний для выбора поставщика, от которого принимаются сущности.'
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
        'Список заказов выбранного поставщика для оформления прихода на склад.'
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
        'Отметьте заказ поставщика, сущности которого нужно принять на склад.'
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
        'Номер заказа поставщика. Выберите заказ, чтобы работать с его сущностями.'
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
      description: 'Ожидаемая дата поступления сущностей по заказу поставщика.'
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
      title: 'Категория сущностей',
      description: 'Фильтрует по категории закупленных сущностей.'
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
        '[data-tour-id="ModalAddNewWaybill-Main"] [data-tour-id="ModalAddNewWaybill-Filter-All"]'
    },
    content: {
      title: 'Все',
      description:
        'Показывает все сущности, в том числе те, у которых по отметкам производства пока нет количества, доступного к приходу.'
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
        'Фильтрует по наличию количества, доступного к приходу по отметкам производства. Красная рамка означает, что такие сущности есть в списке, в том числе на других страницах.'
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
      title: 'Выбор сущностей',
      description: 'Отметьте сущности для добавления в приходную накладную.'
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
      description: 'Обозначение сущности для прихода на склад.'
    }
  },
  {
    attachTo: {
      element:
        '[data-tour-id="ModalAddNewWaybill-Main"] [data-tour-id="ComingTable-Column-Izobrazhenie-4"]'
    },
    content: {
      title: 'Изображение',
      description: 'Превью сущности для прихода на склад.'
    }
  },
  {
    attachTo: {
      element:
        '[data-tour-id="ModalAddNewWaybill-Main"] [data-tour-id="ComingTable-Column-Naimenovanie-5"]'
    },
    content: {
      title: 'Наименование',
      description: 'Наименование сущности для прихода на склад.'
    }
  },
  {
    attachTo: {
      element:
        '[data-tour-id="ModalAddNewWaybill-Main"] [data-tour-id="ComingTable-Column-Tip-6"]'
    },
    content: {
      title: 'Тип',
      description: 'Категория сущности для прихода на склад.'
    }
  },
  {
    attachTo: {
      element:
        '[data-tour-id="ModalAddNewWaybill-Main"] [data-tour-id="ComingTable-Column-Zakazano-7"]'
    },
    content: {
      title: 'Заказано',
      description: 'Количество сущности, заказанное складом у производства.'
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
        'Количество сущности, которое будет принято на склад по создаваемой накладной.'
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
      description: 'Готовность сущности по производственным операциям.'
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
        'Срок, к которому сущность в количестве по ПЗ должна быть полностью готова. Нажмите значок сортировки в заголовке, чтобы изменить сортировку.'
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
        'Требуемая дата готовности минус расчётная дата изготовления. Разница указана в рабочих часах. Отрицательное значение означает опоздание. <a href="https://pksep.github.io/erp_docs/guide/formulas/0001-formulas.html#delay-production" target="_blank" rel="noopener noreferrer">Справочник формул</a>.'
    }
  },
  {
    attachTo: {
      element:
        '[data-tour-id="ModalAddNewWaybill-Main"] [data-tour-id="ComingProviderTable-Filter-PoiskPoNaimenovaniyu-1"]'
    },
    content: {
      title: 'Поиск по наименованию',
      description: 'Поиск по наименованию сущности поставщика.'
    }
  },
  {
    attachTo: {
      element:
        '[data-tour-id="ModalAddNewWaybill-Main"] [data-tour-id="ComingProviderTable-Column-Stolbec1-1"]'
    },
    content: {
      title: 'Выбор сущностей',
      description: 'Отметьте сущности для добавления в приходную накладную.'
    }
  },
  {
    attachTo: {
      element:
        '[data-tour-id="ModalAddNewWaybill-Main"] [data-tour-id="ComingProviderTable-Column-Naimenovanie-2"]'
    },
    content: {
      title: 'Наименование',
      description: 'Наименование сущности для прихода на склад.'
    }
  },
  {
    attachTo: {
      element:
        '[data-tour-id="ModalAddNewWaybill-Main"] [data-tour-id="ComingProviderTable-Column-Izobrazhenie-3"]'
    },
    content: {
      title: 'Изображение',
      description: 'Превью сущности для прихода на склад.'
    }
  },
  {
    attachTo: {
      element:
        '[data-tour-id="ModalAddNewWaybill-Main"] [data-tour-id="ComingProviderTable-Column-Ei-4"]'
    },
    content: {
      title: 'ЕИ',
      description: 'Единица измерения количества сущности.'
    }
  },
  {
    attachTo: {
      element:
        '[data-tour-id="ModalAddNewWaybill-Main"] [data-tour-id="ComingProviderTable-Column-KolVoVZakaze-5"]'
    },
    content: {
      title: 'Кол-во в заказе',
      description: 'Количество сущности в заказе поставщика.'
    }
  },
  {
    attachTo: {
      element:
        '[data-tour-id="ModalAddNewWaybill-Main"] [data-tour-id="ComingProviderTable-Column-KolVoDostupn-6"]'
    },
    content: {
      title: 'Кол-во, доступн...',
      description: 'Количество сущности, доступное для оформления прихода.'
    }
  },
  {
    attachTo: {
      element:
        '[data-tour-id="ModalAddNewWaybill-Main"] [data-tour-id="ComingProviderTable-Column-SummaRub-7"]'
    },
    content: {
      title: 'Сумма, руб',
      description: 'Стоимость сущности поставки в рублях.'
    }
  },
  {
    attachTo: {
      element:
        '[data-tour-id="ModalAddNewWaybill-Main"] [data-tour-id="ComingProviderTable-Column-Primechanie-8"]'
    },
    content: {
      title: 'Примечание',
      description: 'Пояснения к сущности поставки.'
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
        'Переносит отмеченные сущности в таблицу «Выбранные позиции», где можно указать количество на приход.'
    }
  },
  {
    attachTo: {
      element:
        '[data-tour-id="ModalAddNewWaybill-Main"] [data-tour-id="ComingSelectedTable-Column-Oboznachenie-1"]'
    },
    content: {
      title: 'Обозначение',
      description: 'Обозначение сущности для прихода на склад.'
    }
  },
  {
    attachTo: {
      element:
        '[data-tour-id="ModalAddNewWaybill-Main"] [data-tour-id="ComingSelectedTable-Column-Naimenovanie-2"]'
    },
    content: {
      title: 'Наименование',
      description: 'Наименование сущности для прихода на склад.'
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
        'Количество сущности, которое будет принято на склад по создаваемой накладной.'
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
        'Срок, к которому сущность в количестве по ПЗ должна быть полностью готова.'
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
        'Требуемая дата готовности минус расчётная дата изготовления. Разница указана в рабочих часах. Отрицательное значение означает опоздание. <a href="https://pksep.github.io/erp_docs/guide/formulas/0001-formulas.html#delay-production" target="_blank" rel="noopener noreferrer">Справочник формул</a>.'
    }
  },
  {
    attachTo: {
      element:
        '[data-tour-id="ModalAddNewWaybill-Main"] [data-tour-id="ComingSelectedTable-Column-Stolbec6-6"]'
    },
    content: {
      title: 'Удаление сущности',
      description: 'Убирает строку из списка сущностей создаваемой накладной.'
    }
  },
  {
    attachTo: {
      element:
        '[data-tour-id="ModalAddNewWaybill-Main"] [data-tour-id="ComingProviderSelectedTable-Column-Naimenovanie-1"]'
    },
    content: {
      title: 'Наименование',
      description: 'Наименование сущности для прихода на склад.'
    }
  },
  {
    attachTo: {
      element:
        '[data-tour-id="ModalAddNewWaybill-Main"] [data-tour-id="ComingProviderSelectedTable-Column-Tip-2"]'
    },
    content: {
      title: 'Тип',
      description: 'Категория сущности для прихода на склад.'
    }
  },
  {
    attachTo: {
      element:
        '[data-tour-id="ModalAddNewWaybill-Main"] [data-tour-id="ComingProviderSelectedTable-Column-Ei-3"]'
    },
    content: {
      title: 'ЕИ',
      description: 'Единица измерения количества сущности.'
    }
  },
  {
    attachTo: {
      element:
        '[data-tour-id="ModalAddNewWaybill-Main"] [data-tour-id="ComingProviderSelectedTable-Column-KolVoVZakaze-4"]'
    },
    content: {
      title: 'Кол-во в заказе',
      description: 'Количество сущности в заказе поставщика.'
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
        'Количество сущности, которое будет принято на склад по создаваемой накладной.'
    }
  },
  {
    attachTo: {
      element:
        '[data-tour-id="ModalAddNewWaybill-Main"] [data-tour-id="ComingProviderSelectedTable-Column-SummaRub-6"]'
    },
    content: {
      title: 'Сумма, руб',
      description: 'Стоимость сущности поставки в рублях.'
    }
  },
  {
    attachTo: {
      element:
        '[data-tour-id="ModalAddNewWaybill-Main"] [data-tour-id="ComingProviderSelectedTable-Column-Primechanie-7"]'
    },
    content: {
      title: 'Примечание',
      description: 'Пояснения к сущности поставки.'
    }
  },
  {
    attachTo: {
      element:
        '[data-tour-id="ModalAddNewWaybill-Main"] [data-tour-id="ComingProviderSelectedTable-Column-Stolbec8-8"]'
    },
    content: {
      title: 'Удаление сущности',
      description: 'Убирает строку из списка сущностей создаваемой накладной.'
    }
  },
  {
    attachTo: {
      element:
        '[data-tour-id="ModalAddNewWaybill-Main"] [data-tour-id="ComingProviderSelectedTable-Field-VveditePrimechanie-1"]'
    },
    content: {
      title: 'Введите примечание',
      description: 'Добавьте пояснения к выбранной сущности прихода.'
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
        'Изображения, документы и другие вложения, связанные с сущностью.'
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
      description: 'Порядковый номер строки в таблице.'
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
      description: tourActionDescriptions.printSelectedFiles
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
      description: 'Описание накладной или служебное примечание к ней.'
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
        'Создаёт приходную накладную и принимает выбранные сущности на склад в указанном количестве. Доступно после добавления сущностей и при наличии права на создание прихода.'
    }
  }
];
