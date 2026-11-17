import type { TourStep } from '@/stores/onboarding';

/**
 * @title Добавление новой накладной
 * @type Modal
 */
export const modalAddNewWaybillTour: TourStep[] = [
  {
    attachTo: { element: '[data-tour-id="ModalAddNewWaybill-Main"]' },
    content: {
      title: 'Добавление новой накладной',
      description:
        'Основные элементы модального окна «Добавление новой накладной».'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="ModalAddNewWaybill-Filter-Postavschik-1"]'
    },
    content: {
      title: 'Поставщик:',
      description: 'Фильтрация данных по значению «Поставщик:».'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="ModalAddNewWaybill-Filter-AvailableComing"]'
    },
    content: {
      title: 'Доступные на приход',
      description:
        'Показывает позиции с доступным количеством на приход. Красная рамка означает, что такие позиции есть во всей текущей выборке, включая другие страницы. При переключении между «Все» и «Доступные на приход» подсветка сохраняется до ответа сервера.'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="ModalAddNewWaybill-Button-Dobavit-1"]'
    },
    content: {
      title: 'Добавить',
      description: 'Добавление новой записи.'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="ModalAddNewWaybill-Button-Otmenit-2"]'
    },
    content: {
      title: 'Отменить',
      description: 'Закрытие без сохранения изменений.'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="ModalAddNewWaybill-Button-Sozdat-3"]'
    },
    content: {
      title: 'Создать',
      description: 'Добавление новой позиции в справочник.'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="DeliveriesByCompanyTable-Column-Stolbec1-1"]'
    },
    content: {
      title: 'Служебный столбец',
      description:
        'Выбор записи или доступ к дополнительным действиям со строкой.'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="DeliveriesByCompanyTable-Column-Zakaza-2"]'
    },
    content: {
      title: '№ Заказа',
      description: 'Номер заказа.'
    }
  },
  {
    attachTo: {
      element:
        '[data-tour-id="DeliveriesByCompanyTable-Column-DataSozdaniya-3"]'
    },
    content: {
      title: 'Дата создания',
      description: 'Дата создания производственного задания.'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="DeliveriesByCompanyTable-Column-SchetaIData-4"]'
    },
    content: {
      title: '№ счёта и дата',
      description: '№ счёта и дата для текущей записи.'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="DeliveriesByCompanyTable-Column-SummaRub-5"]'
    },
    content: {
      title: 'Сумма, руб',
      description: 'Сумма заказа в рублях.'
    }
  },
  {
    attachTo: {
      element:
        '[data-tour-id="DeliveriesByCompanyTable-Column-PlaniruemayaDataPrihoda-6"]'
    },
    content: {
      title: 'Планируемая дата прихода',
      description: 'Планируемая дата прихода для текущей записи.'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="DeliveriesByCompanyTable-Column-Status-7"]'
    },
    content: {
      title: 'Статус',
      description: 'Фильтрация списка изделий по статусу.'
    }
  },
  {
    attachTo: {
      element:
        '[data-tour-id="DeliveriesByCompanyTable-Filter-PoiskPoNomeruZakazaIMaterialu-1"]'
    },
    content: {
      title: 'Поиск по номеру заказа и материалу',
      description:
        'Фильтрация данных по значению «Поиск по номеру заказа и материалу».'
    }
  },
  {
    attachTo: {
      element:
        '[data-tour-id="ComingProviderSelectedTable-Column-Naimenovanie-1"]'
    },
    content: {
      title: 'Наименование',
      description: 'Наименование детали'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="ComingProviderSelectedTable-Column-Tip-2"]'
    },
    content: {
      title: 'Тип',
      description: 'Тип документа (Медиа, КД, ЧЖ и т.д.).'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="ComingProviderSelectedTable-Column-Ei-3"]'
    },
    content: {
      title: 'ЕИ',
      description: 'Единица измерения сущности.'
    }
  },
  {
    attachTo: {
      element:
        '[data-tour-id="ComingProviderSelectedTable-Column-KolVoVZakaze-4"]'
    },
    content: {
      title: 'Кол-во в заказе',
      description: 'Кол-во в заказе для текущей записи.'
    }
  },
  {
    attachTo: {
      element:
        '[data-tour-id="ComingProviderSelectedTable-Column-KolVoNaPrihod-5"]'
    },
    content: {
      title: 'Кол-во на приход',
      description: 'Кол-во на приход для текущей записи.'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="ComingProviderSelectedTable-Column-SummaRub-6"]'
    },
    content: {
      title: 'Сумма, руб',
      description: 'Сумма заказа в рублях.'
    }
  },
  {
    attachTo: {
      element:
        '[data-tour-id="ComingProviderSelectedTable-Column-Primechanie-7"]'
    },
    content: {
      title: 'Примечание',
      description: 'Дополнительное описание содержимого файла'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="ComingProviderSelectedTable-Column-Stolbec8-8"]'
    },
    content: {
      title: 'Служебный столбец',
      description:
        'Выбор записи или доступ к дополнительным действиям со строкой.'
    }
  },
  {
    attachTo: {
      element:
        '[data-tour-id="ComingProviderSelectedTable-Field-VveditePrimechanie-1"]'
    },
    content: {
      title: 'Введите примечание',
      description: 'Поле «Введите примечание».'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="ComingProviderTable-Column-Stolbec1-1"]'
    },
    content: {
      title: 'Служебный столбец',
      description:
        'Выбор записи или доступ к дополнительным действиям со строкой.'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="ComingProviderTable-Column-Naimenovanie-2"]'
    },
    content: {
      title: 'Наименование',
      description: 'Наименование детали'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="ComingProviderTable-Column-Izobrazhenie-3"]'
    },
    content: {
      title: 'Изображение',
      description: 'превью детали'
    }
  },
  {
    attachTo: { element: '[data-tour-id="ComingProviderTable-Column-Ei-4"]' },
    content: {
      title: 'ЕИ',
      description: 'Единица измерения сущности.'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="ComingProviderTable-Column-KolVoVZakaze-5"]'
    },
    content: {
      title: 'Кол-во в заказе',
      description: 'Кол-во в заказе для текущей записи.'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="ComingProviderTable-Column-KolVoDostupn-6"]'
    },
    content: {
      title: 'Кол-во, доступн...',
      description: 'Кол-во, доступн... для текущей записи.'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="ComingProviderTable-Column-SummaRub-7"]'
    },
    content: {
      title: 'Сумма, руб',
      description: 'Сумма заказа в рублях.'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="ComingProviderTable-Column-Primechanie-8"]'
    },
    content: {
      title: 'Примечание',
      description: 'Дополнительное описание содержимого файла'
    }
  },
  {
    attachTo: {
      element:
        '[data-tour-id="ComingProviderTable-Filter-PoiskPoNaimenovaniyu-1"]'
    },
    content: {
      title: 'Поиск по наименованию',
      description: 'Фильтрация данных по значению «Поиск по наименованию».'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="ComingSelectedTable-Column-Oboznachenie-1"]'
    },
    content: {
      title: 'Обозначение',
      description: '"Обозначение сущности."'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="ComingSelectedTable-Column-Naimenovanie-2"]'
    },
    content: {
      title: 'Наименование',
      description: 'Наименование детали'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="ComingSelectedTable-Column-KolVoNaPrihod-3"]'
    },
    content: {
      title: 'Кол-во на приход',
      description: 'Кол-во на приход для текущей записи.'
    }
  },
  {
    attachTo: {
      element:
        '[data-tour-id="ComingSelectedTable-Column-MaksDostupnoePoOtmetkam-4"]'
    },
    content: {
      title: 'Макс. доступное по отметкам',
      description: 'Макс. доступное по отметкам для текущей записи.'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="ComingSelectedTable-Column-RequiredDate-5"]'
    },
    content: {
      title: 'Дата требуемой готовности',
      description:
        'Дата и время требуемой готовности последней производственной операции выбранной позиции.'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="ComingSelectedTable-Column-ProductionDelay-6"]'
    },
    content: {
      title: 'Просрочка изготовления',
      description:
        'Просрочка изготовления выбранной позиции в часах. Отрицательные значения выделены красным, нулевые и положительные — зелёным.'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="ComingSelectedTable-Column-Stolbec6-6"]'
    },
    content: {
      title: 'Служебный столбец',
      description:
        'Выбор записи или доступ к дополнительным действиям со строкой.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="ComingTable-Column-Stolbec1-1"]' },
    content: {
      title: 'Служебный столбец',
      description:
        'Выбор записи или доступ к дополнительным действиям со строкой.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="ComingTable-Column-Stolbec2-2"]' },
    content: {
      title: 'Служебный столбец',
      description:
        'Выбор записи или доступ к дополнительным действиям со строкой.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="ComingTable-Column-Oboznachenie-3"]' },
    content: {
      title: 'Обозначение',
      description: '"Обозначение сущности."'
    }
  },
  {
    attachTo: { element: '[data-tour-id="ComingTable-Column-Izobrazhenie-4"]' },
    content: {
      title: 'Изображение',
      description: 'превью детали'
    }
  },
  {
    attachTo: { element: '[data-tour-id="ComingTable-Column-Naimenovanie-5"]' },
    content: {
      title: 'Наименование',
      description: 'Наименование детали'
    }
  },
  {
    attachTo: { element: '[data-tour-id="ComingTable-Column-Tip-6"]' },
    content: {
      title: 'Тип',
      description: 'Тип документа (Медиа, КД, ЧЖ и т.д.).'
    }
  },
  {
    attachTo: { element: '[data-tour-id="ComingTable-Column-Zakazano-7"]' },
    content: {
      title: 'Заказано',
      description: 'Заказанное кол-во на склад у производства.'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="ComingTable-Column-KolVoNaPrihod-8"]'
    },
    content: {
      title: 'Кол-во на приход',
      description: 'Кол-во на приход для текущей записи.'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="ComingTable-Column-MaksDostupnoePoOtmetkam-9"]'
    },
    content: {
      title: 'Макс. доступное по отметкам',
      description: 'Макс. доступное по отметкам для текущей записи.'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="ComingTable-Column-ProcentGotovnosti-10"]'
    },
    content: {
      title: 'Процент готовности',
      description:
        '`Сумма годных отметок последней операции / «Заказано на производстве» × 100%, не более 100%.`'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="ComingTable-Column-RequiredDate-11"]'
    },
    content: {
      title: 'Дата требуемой готовности',
      description:
        'Дата и время требуемой готовности последней производственной операции. По умолчанию при открытии окна и сбросе фильтров применяется сортировка по возрастанию: заполненные даты идут от ранних к поздним, затем позиции без даты. Значок в заголовке позволяет менять направление или отключать сортировку по дате. Сортировка применяется ко всей выборке до пагинации.'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="ComingTable-Column-ProductionDelay-12"]'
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
        '[data-tour-id="ComingTable-Filter-PoiskPoOboznacheniyuINaimenovaniyu-1"]'
    },
    content: {
      title: 'Поиск по обозначению и наименованию',
      description:
        'Фильтрует позиции по обозначению и наименованию. Во время поиска скелетоны заменяют строки таблицы, остальные поля окна остаются доступны.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="ModalKitsList-Button-Otmenit-1"]' },
    content: {
      title: 'Отменить',
      description: 'Закрытие без сохранения изменений.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="ModalKitsList-Button-Sohranit-2"]' },
    content: {
      title: 'Сохранить',
      description: 'Сохранение внесённых изменений.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="KitsListTable-Column-Stolbec1-1"]' },
    content: {
      title: 'Служебный столбец',
      description:
        'Выбор записи или доступ к дополнительным действиям со строкой.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="KitsListTable-Column-Element-2"]' },
    content: {
      title: '№',
      description: 'Порядковый номер в списке.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="KitsListTable-Column-Zakaza-3"]' },
    content: {
      title: '№ заказа',
      description: '№ заказа для текущей записи.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="KitsListTable-Column-Sobrano-4"]' },
    content: {
      title: 'Собрано',
      description: 'скомплектовано по текущей сборке'
    }
  },
  {
    attachTo: { element: '[data-tour-id="KitsListTable-Column-Sotrudnik-5"]' },
    content: {
      title: 'Сотрудник',
      description: 'Ответственный за выполнение задания.'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="KitsListTable-Column-KolVoNaOtgruzku-6"]'
    },
    content: {
      title: 'Кол-во на отгрузку',
      description: 'Кол-во на отгрузку для текущей записи.'
    }
  }
];
