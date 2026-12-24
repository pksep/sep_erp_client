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
        'В карточке оформляют приходную накладную от производства или поставщика.'
    }
  },
  {
    attachTo: {
      element:
        '[data-tour-id="ModalAddNewWaybill-Main"] [data-tour-id="ModalAddNewWaybill-Source"]'
    },
    content: {
      title: 'Поставщик',
      description:
        'Производственное направление, от которого оформляется приход.'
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
        'Открывает список поставщиков для накладной. После выбора в форме доступны заказы этой компании.'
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
        '[data-tour-id="ModalAddNewWaybill-Main"] [data-tour-id="DeliveriesByCompanyTable-Column-Stolbec1-1"]'
    },
    content: {
      title: 'Выбор заказа',
      description:
        'Флажок выбирает один заказ поставщика и показывает его позиции для прихода.'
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
        'Номер заказа поставщика, по которому доступны позиции для прихода.'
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
        '[data-tour-id="ModalAddNewWaybill-Main"] [data-tour-id="DeliveriesByCompanyTable-Filter-PoiskPoNomeruZakazaIMaterialu-1"]'
    },
    content: {
      title: 'Поиск по номеру заказа и материалу',
      description:
        'Поиск по номеру заказа, наименованию, обозначению и альтернативному названию материала.'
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
        '[data-tour-id="ModalAddNewWaybill-Main"] [data-tour-id="ModalAddNewWaybill-Filter-All"]'
    },
    content: {
      title: 'Все',
      description:
        'Показывает все позиции производства, включая позиции, по которым пока нет доступного к приходу количества.'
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
        'Фильтрует по наличию количества, доступного к приходу по отметкам производства.'
    }
  },
  {
    attachTo: {
      element:
        '[data-tour-id="ModalAddNewWaybill-Main"] [data-tour-id="ModalAddNewWaybill-ProductionPositions"]'
    },
    content: {
      title: 'Позиции производства',
      description:
        'В таблице показаны позиции производства, заказанное количество, готовность и доступное количество для прихода.'
    }
  },
  {
    attachTo: {
      element:
        '[data-tour-id="ModalAddNewWaybill-Main"] [data-tour-id="ComingTable-Column-Stolbec1-1"]'
    },
    content: {
      title: 'Выбор позиций',
      description:
        'Флажки отмечают позиции для добавления в приходную накладную.'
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
      description: 'Обозначение позиции для прихода на склад.'
    }
  },
  {
    attachTo: {
      element:
        '[data-tour-id="ModalAddNewWaybill-Main"] [data-tour-id="ComingTable-Column-Izobrazhenie-4"]'
    },
    content: {
      title: 'Изображение',
      description: 'Превью позиции для прихода на склад.'
    }
  },
  {
    attachTo: {
      element:
        '[data-tour-id="ModalAddNewWaybill-Main"] [data-tour-id="ComingTable-Column-Naimenovanie-5"]'
    },
    content: {
      title: 'Наименование',
      description:
        'Наименование позиции. По нажатию открывается краткая информация.'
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
      description:
        'Оставшееся количество по заказам склада с учётом уже изготовленного.'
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
        'Количество для приёмки. Для деталей оно задаётся в поле, для сборки нажатие на количество открывает список наборов.'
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
        'Дата и время, к которым должно быть готово количество по производственному заданию. По заголовку можно изменить порядок сортировки по этому сроку.'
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
        'Требуемая дата готовности минус расчётная дата изготовления. Разница указана в рабочих часах и минутах. Отрицательное значение означает опоздание. <a href="https://pksep.github.io/erp_docs/guide/formulas/0001-formulas.html#delay-production" target="_blank" rel="noopener noreferrer">Справочник формул</a>.'
    }
  },
  {
    attachTo: {
      element:
        '[data-tour-id="ModalAddNewWaybill-Main"] [data-tour-id="ComingTable-Filter-PoiskPoOboznacheniyuINaimenovaniyu-1"]'
    },
    content: {
      title: 'Поиск по обозначению и наименованию',
      description: 'Поиск по обозначению и наименованию позиции.'
    }
  },
  {
    attachTo: {
      element:
        '[data-tour-id="ModalAddNewWaybill-Main"] [data-tour-id="ComingProviderTable-Main"]'
    },
    content: {
      title: 'Позиции заказа поставщика',
      description:
        'В таблице показаны позиции выбранного заказа, количество в заказе и остаток, доступный к приходу.'
    }
  },
  {
    attachTo: {
      element:
        '[data-tour-id="ModalAddNewWaybill-Main"] [data-tour-id="ComingProviderTable-Column-Stolbec1-1"]'
    },
    content: {
      title: 'Выбор позиций',
      description:
        'Флажки отмечают позиции для добавления в приходную накладную.'
    }
  },
  {
    attachTo: {
      element:
        '[data-tour-id="ModalAddNewWaybill-Main"] [data-tour-id="ComingProviderTable-Column-Naimenovanie-2"]'
    },
    content: {
      title: 'Наименование',
      description:
        'Наименование позиции заказа поставщика. По нажатию открывается краткая информация.'
    }
  },
  {
    attachTo: {
      element:
        '[data-tour-id="ModalAddNewWaybill-Main"] [data-tour-id="ComingProviderTable-Column-Izobrazhenie-3"]'
    },
    content: {
      title: 'Изображение',
      description: 'Превью позиции для прихода на склад.'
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
      title: 'Кол-во, доступное на приход',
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
        '[data-tour-id="ModalAddNewWaybill-Main"] [data-tour-id="ComingProviderTable-Filter-PoiskPoNaimenovaniyu-1"]'
    },
    content: {
      title: 'Поиск по наименованию',
      description:
        'Поиск по наименованию и альтернативным названиям позиций заказа поставщика.'
    }
  },
  {
    attachTo: {
      element:
        '[data-tour-id="ModalAddNewWaybill-Main"] [data-tour-id="ModalAddNewWaybill-Button-Dobavit-1"]'
    },
    content: {
      title: 'Добавить',
      description: 'Переносит отмеченные позиции в таблицу «Выбранные позиции».'
    }
  },
  {
    attachTo: {
      element:
        '[data-tour-id="ModalAddNewWaybill-Main"] [data-tour-id="ModalAddNewWaybill-Recognize"]'
    },
    content: {
      title: 'Распознать файл',
      description:
        'Извлекает строки из документов поставщика и показывает варианты материалов для каждой строки. Распознавание доступно до выбора заказа.'
    }
  },
  {
    attachTo: {
      element:
        '[data-tour-id="ModalAddNewWaybill-Main"] [data-tour-id="ModalAddNewWaybill-AddDraftMaterial"]'
    },
    content: {
      title: 'Добавить материал',
      description:
        'Открывает каталог материалов. Выбранные материалы добавляются в черновик прихода и сопоставляются с позициями после выбора заказа.'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="ModalAddNewWaybill-RecognizedPositions"]'
    },
    content: {
      title: 'Документы',
      description:
        'Показывает загруженные документы и распознанные строки. Удаление файла убирает его неподтверждённые строки.'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="SupplierInvoiceReview-DocumentName"]'
    },
    content: {
      title: 'Наименование в документе',
      description: 'Наименование товара, распознанное в документе поставщика.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="SupplierInvoiceReview-Quantity"]' },
    content: {
      title: 'Количество',
      description: 'Количество и единица измерения по документу.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="SupplierInvoiceReview-Amount"]' },
    content: {
      title: 'Сумма без НДС, руб.',
      description: 'Сумма за всё количество в строке без НДС.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="SupplierInvoiceReview-Material"]' },
    content: {
      title: 'Материал в каталоге',
      description:
        'Показывает подходящие материалы из заказа и каталога. Название открывает карточку. Значок с плюсом переносит материал, количество и сумму в выбранные позиции.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="SupplierInvoiceReview-Catalog"]' },
    content: {
      title: 'Выбрать из каталога',
      description:
        'Открывает общий каталог для выбора материала к строке документа.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="SupplierInvoiceReview-Create"]' },
    content: {
      title: 'Создать новый материал',
      description:
        'Открывает карточку с наименованием из документа. После сохранения материал добавляется в выбранные позиции прихода.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="SupplierInvoiceReview-Skip"]' },
    content: {
      title: 'Удалить распознанную строку',
      description: 'Убирает строку документа из списка распознанных позиций.'
    }
  },
  {
    attachTo: {
      element:
        '[data-tour-id="ModalAddNewWaybill-Main"] [data-tour-id="ModalAddNewWaybill-SelectedPositions"]'
    },
    content: {
      title: 'Выбранные позиции',
      description:
        'В таблице собраны позиции накладной. Количество на приход уточняется по каждой строке.'
    }
  },
  {
    attachTo: {
      element:
        '[data-tour-id="ModalAddNewWaybill-Main"] [data-tour-id="ComingSelectedTable-Column-Oboznachenie-1"]'
    },
    content: {
      title: 'Обозначение',
      description: 'Обозначение позиции для прихода на склад.'
    }
  },
  {
    attachTo: {
      element:
        '[data-tour-id="ModalAddNewWaybill-Main"] [data-tour-id="ComingSelectedTable-Column-Naimenovanie-2"]'
    },
    content: {
      title: 'Наименование',
      description:
        'Наименование позиции. По нажатию открывается краткая информация.'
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
        'Количество для приёмки. Для сборки нажатие на количество открывает выбор наборов.'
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
        'Дата и время, к которым должно быть готово количество по производственному заданию.'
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
        'Требуемая дата готовности минус расчётная дата изготовления. Разница указана в рабочих часах и минутах. Отрицательное значение означает опоздание. <a href="https://pksep.github.io/erp_docs/guide/formulas/0001-formulas.html#delay-production" target="_blank" rel="noopener noreferrer">Справочник формул</a>.'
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
      description: 'Наименование позиции для прихода на склад.'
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
      title: 'Примечание',
      description: 'Описание позиции накладной или служебное примечание к ней.'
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
      description: 'Показывает файл, выбранный в таблице вложений.'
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
        'Названия прикреплённых документов. По названию или двойному нажатию на строку открывается карточка файла.'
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
        'Флажки отмечают файлы для печати или открепления. Флажок в заголовке отмечает все доступные файлы.'
    }
  },
  {
    attachTo: {
      element:
        '[data-tour-id="ModalAddNewWaybill-Main"] [data-tour-id="TableDocument-Button-Pechat-1"]'
    },
    content: {
      title: 'Печать',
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
        'Прикрепляет файлы, перенесённые в область или выбранные на устройстве.'
    }
  },
  {
    attachTo: {
      element:
        '[data-tour-id="ModalAddNewWaybill-Main"] [data-tour-id="AttachFileComponent-Button-DobavitIzBazy-1"]'
    },
    content: {
      title: 'Добавить из базы',
      description: 'Открывает базу файлов для выбора вложений.'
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
        'Оформляет приходную накладную и принимает выбранные позиции на склад в указанном количестве.'
    }
  }
];
