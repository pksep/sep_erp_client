import type { TourStep } from '@/stores/onboarding';

/**
 * @title Компания
 * @type Modal
 */
export const modalCompanyTour: TourStep[] = [
  {
    attachTo: { element: '[data-tour-id="ModalCompany-Main"]' },
    content: {
      title: 'Компания',
      description: 'Основные элементы модального окна «Компания».'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="ModalCompany-Button-IstoriyaIzmenenii-1"]'
    },
    content: {
      title: 'История изменений',
      description: 'Выполняет действие «История изменений».'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="ModalCompany-Field-VveditePrimechanie-1"]'
    },
    content: {
      title: 'Введите примечание',
      description: 'Поле «Введите примечание».'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="ModalCompany-Field-VvediteNaimenovanie-2"]'
    },
    content: {
      title: 'Введите Наименование',
      description: 'Поле «Введите Наименование».'
    }
  },
  {
    attachTo: { element: '[data-tour-id="ModalCompany-Field-VvediteInn-3"]' },
    content: {
      title: 'Введите ИНН',
      description: 'Поле «Введите ИНН».'
    }
  },
  {
    attachTo: { element: '[data-tour-id="ModalCompany-Field-VvediteKpp-4"]' },
    content: {
      title: 'Введите КПП',
      description: 'Поле «Введите КПП».'
    }
  },
  {
    attachTo: { element: '[data-tour-id="ModalCompany-Button-Arhiv-2"]' },
    content: {
      title: 'Архив',
      description: 'Перемещение завершенных заданий в архив.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="ModalCompany-Button-Otmenit-3"]' },
    content: {
      title: 'Отменить',
      description: 'Закрытие без сохранения изменений.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="ModalCompany-Button-Pechat-4"]' },
    content: {
      title: 'Печать',
      description: 'Вывод списка задач на печать.'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="ModalCompany-Button-Redaktirovat-5"]'
    },
    content: {
      title: 'Редактировать',
      description:
        'Редактирование выбранного заказа. Требуется выбор позиции в таблице.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="ModalCompany-Button-Otmenit-6"]' },
    content: {
      title: 'Отменить',
      description: 'Закрытие без сохранения изменений.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="ModalCompany-Button-Sohranit-7"]' },
    content: {
      title: 'Сохранить',
      description: 'Сохранение внесённых изменений.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="ModalCompany-Button-Arhiv-8"]' },
    content: {
      title: 'Архив',
      description: 'Перемещение завершенных заданий в архив.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="RequisiteTable-Column-Stolbec1-1"]' },
    content: {
      title: 'Служебный столбец',
      description:
        'Выбор записи или доступ к дополнительным действиям со строкой.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="RequisiteTable-Field-Pole1-1"]' },
    content: {
      title: 'Поле 1',
      description: 'Поле «Поле 1».'
    }
  },
  {
    attachTo: { element: '[data-tour-id="RequisiteTable-Button-Deistvie1-1"]' },
    content: {
      title: 'Действие 1',
      description: 'Выполняет действие «Действие 1».'
    }
  },
  {
    attachTo: { element: '[data-tour-id="RequisiteTable-Button-Dobavit-2"]' },
    content: {
      title: 'Добавить',
      description: 'Добавление новой записи.'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="AttachFileComponent-Button-DobavitIzBazy-1"]'
    },
    content: {
      title: 'Добавить из базы',
      description: 'Выполняет действие «Добавить из базы».'
    }
  },
  {
    attachTo: { element: '[data-tour-id="TableDocument-Column-Element-1"]' },
    content: {
      title: '№',
      description: 'Порядковый номер в списке.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="TableDocument-Column-Faily-2"]' },
    content: {
      title: 'Файлы',
      description: 'Файлы, прикреплённые к текущей записи.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="TableDocument-Column-Stolbec3-3"]' },
    content: {
      title: 'Служебный столбец',
      description:
        'Выбор записи или доступ к дополнительным действиям со строкой.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="TableDocument-Button-Pechat-1"]' },
    content: {
      title: 'Печать',
      description: 'Вывод списка задач на печать.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="TableDocument-Button-Udalit-2"]' },
    content: {
      title: 'Удалить',
      description: 'Удаление выбранной записи.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="ModalOpenFile-Button-Otkryt-1"]' },
    content: {
      title: 'Открыть',
      description: 'Выполняет действие «Открыть».'
    }
  },
  {
    attachTo: { element: '[data-tour-id="ModalOpenFile-Button-Skachat-2"]' },
    content: {
      title: 'Скачать',
      description: 'Выполняет действие «Скачать».'
    }
  },
  {
    attachTo: { element: '[data-tour-id="ModalOpenFile-Button-Pechat-3"]' },
    content: {
      title: 'Печать',
      description: 'Вывод списка задач на печать.'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="ModalOpenFile-Button-IstoriyaIzmenenii-4"]'
    },
    content: {
      title: 'История изменений',
      description: 'Выполняет действие «История изменений».'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="ModalOpenFile-Button-Prinadlezhnost-5"]'
    },
    content: {
      title: 'Принадлежность',
      description: 'Выполняет действие «Принадлежность».'
    }
  },
  {
    attachTo: {
      element:
        '[data-tour-id="ModalOpenFile-Button-ProsmotretDrugieVersiiDokumenta-6"]'
    },
    content: {
      title: 'Просмотреть другие версии документа',
      description: 'Выполняет действие «Просмотреть другие версии документа».'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="ModalOpenFile-Button-Redaktirovat-7"]'
    },
    content: {
      title: 'Редактировать',
      description:
        'Редактирование выбранного заказа. Требуется выбор позиции в таблице.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="ModalOpenFile-Field-Pole1-1"]' },
    content: {
      title: 'Поле 1',
      description: 'Поле «Поле 1».'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="ModalOpenFile-Filter-Otvetstvennyi-1"]'
    },
    content: {
      title: 'Ответственный:',
      description: 'Фильтрация данных по значению «Ответственный:».'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="ModalOpenFile-Field-VvediteNaimenovanie-2"]'
    },
    content: {
      title: 'Введите наименование',
      description: 'Поле «Введите наименование».'
    }
  },
  {
    attachTo: { element: '[data-tour-id="ModalOpenFile-Button-Otmena-8"]' },
    content: {
      title: 'Отмена',
      description: 'Выполняет действие «Отмена».'
    }
  },
  {
    attachTo: { element: '[data-tour-id="ModalOpenFile-Button-Sohranit-9"]' },
    content: {
      title: 'Сохранить',
      description: 'Сохранение внесённых изменений.'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="AttachContactComponent-Column-Element-1"]'
    },
    content: {
      title: '№',
      description: 'Порядковый номер в списке.'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="AttachContactComponent-Column-Fio-2"]'
    },
    content: {
      title: 'ФИО',
      description: 'Фамилия, Имя и Отчество контакта.'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="AttachContactComponent-Column-Dolzhnost-3"]'
    },
    content: {
      title: 'Должность',
      description: 'Должность для текущей записи.'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="AttachContactComponent-Column-Stolbec4-4"]'
    },
    content: {
      title: 'Служебный столбец',
      description:
        'Выбор записи или доступ к дополнительным действиям со строкой.'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="AttachContactComponent-Button-Dobavit-1"]'
    },
    content: {
      title: 'Добавить',
      description: 'Добавление новой записи.'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="AttachContactComponent-Button-DobavitIzBazy-2"]'
    },
    content: {
      title: 'Добавить из базы',
      description: 'Выполняет действие «Добавить из базы».'
    }
  },
  {
    attachTo: { element: '[data-tour-id="SelectAttachment-Column-Element-1"]' },
    content: {
      title: '№',
      description: 'Порядковый номер в списке.'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="SelectAttachment-Column-Naimenovanie-2"]'
    },
    content: {
      title: 'Наименование',
      description: 'Наименование детали'
    }
  },
  {
    attachTo: { element: '[data-tour-id="SelectAttachment-Filter-Poisk-1"]' },
    content: {
      title: 'Поиск',
      description: 'Поиск по обозначению и наименованию изделия.'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="SelectAttachment-Button-DobavitIzBazy-1"]'
    },
    content: {
      title: 'Добавить из базы',
      description: 'Выполняет действие «Добавить из базы».'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="ModalHistoryAction-Filter-Filtr1-1"]'
    },
    content: {
      title: 'Фильтр 1',
      description: 'Фильтрация данных по значению «Фильтр 1».'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="ModalHistoryAction-Filter-Filtr2-2"]'
    },
    content: {
      title: 'Фильтр 2',
      description: 'Фильтрация данных по значению «Фильтр 2».'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="ModalHistoryAction-Button-Sbrosit-1"]'
    },
    content: {
      title: 'Сбросить',
      description: 'Выполняет действие «Сбросить».'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="ModalHistoryAction-Column-DataIVremya-1"]'
    },
    content: {
      title: 'Дата и время',
      description: 'Дата и время выполнения действия.'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="ModalHistoryAction-Column-Sotrudnik-2"]'
    },
    content: {
      title: 'Сотрудник',
      description: 'Ответственный за выполнение задания.'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="ModalHistoryAction-Column-TipSuschnosti-3"]'
    },
    content: {
      title: 'Тип сущности',
      description: 'Тип сущности.'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="ModalHistoryAction-Column-Deistvie-4"]'
    },
    content: {
      title: 'Действие',
      description: 'Выполненное действие с сущностью.'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="ModalHistoryAction-Button-Zakryt-2"]'
    },
    content: {
      title: 'Закрыть',
      description: 'Закрытие окна.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="CompanyOrders-Filter-Filtr1-1"]' },
    content: {
      title: 'Фильтр 1',
      description: 'Фильтрация данных по значению «Фильтр 1».'
    }
  },
  {
    attachTo: { element: '[data-tour-id="CompanyOrders-Filter-Status-2"]' },
    content: {
      title: 'Статус:',
      description: 'Фильтрация списка изделий по статусу.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="CompanyOrders-Column-Element-1"]' },
    content: {
      title: '№',
      description: 'Порядковый номер в списке.'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="CompanyOrders-Column-NomerZakaza-2"]'
    },
    content: {
      title: 'Номер заказа',
      description: 'Номер заказа покупателя или внутреннего заказа.'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="CompanyOrders-Column-PlaniruemayaDataPrihoda-3"]'
    },
    content: {
      title: 'Планируемая дата прихода',
      description: 'Планируемая дата прихода для текущей записи.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="CompanyOrders-Column-DataZakaza-4"]' },
    content: {
      title: 'Дата заказа',
      description: 'Дата заказа для текущей записи.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="CompanyOrders-Column-SummaRub-5"]' },
    content: {
      title: 'Сумма, руб',
      description: 'Сумма заказа в рублях.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="CompanyOrders-Column-Schet-6"]' },
    content: {
      title: 'Счет',
      description: 'Счет для текущей записи.'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="CompanyOrders-Column-KolVoPozicii-7"]'
    },
    content: {
      title: 'Кол-во позиций',
      description: 'Кол-во позиций для текущей записи.'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="CompanyOrders-Column-Primechanie-8"]'
    },
    content: {
      title: 'Примечание',
      description: 'Дополнительное описание содержимого файла'
    }
  },
  {
    attachTo: { element: '[data-tour-id="CompanyOrders-Column-Status-9"]' },
    content: {
      title: 'Статус',
      description: 'Фильтрация списка изделий по статусу.'
    }
  },
  {
    attachTo: {
      element:
        '[data-tour-id="CompanyOrders-Filter-PoiskPoNomeruSchetaIZakaza-3"]'
    },
    content: {
      title: 'Поиск по номеру счета и заказа',
      description:
        'Фильтрация данных по значению «Поиск по номеру счета и заказа».'
    }
  }
];
