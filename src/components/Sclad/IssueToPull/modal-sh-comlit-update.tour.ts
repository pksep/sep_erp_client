import type { TourStep } from '@/stores/onboarding';

/**
 * @title Редактирование отгрузки/комплектации
 * @type Modal
 */
export const modalShComlitUpdateTour: TourStep[] = [
  {
    attachTo: { element: '[data-tour-id="ModalShComlitUpdate-Main"]' },
    content: {
      title: 'Редактирование отгрузки/комплектации',
      description:
        'Основные элементы модального окна «Редактирование отгрузки/комплектации».'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="ModalShComlitUpdate-Button-Vybrat-1"]'
    },
    content: {
      title: 'Выбрать',
      description: 'Выбор записи для дальнейшего действия.'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="ModalShComlitUpdate-Field-VveditePrimechanie-1"]'
    },
    content: {
      title: 'Введите примечание',
      description: 'Поле «Введите примечание».'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="ModalShComlitUpdate-Button-Otmenit-2"]'
    },
    content: {
      title: 'Отменить',
      description: 'Закрытие без сохранения изменений.'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="ModalShComlitUpdate-Button-Sohranit-3"]'
    },
    content: {
      title: 'Сохранить',
      description: 'Сохранение внесённых изменений.'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="ModalShComlitUpdate-Button-OtmenitOtgruzku-4"]'
    },
    content: {
      title: 'Отменить отгрузку',
      description: 'Выполняет действие «Отменить отгрузку».'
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
      element: '[data-tour-id="ShippedGoodsTable-Column-ZakazaPodzakaza-1"]'
    },
    content: {
      title: '№ Заказа / подзаказа',
      description: '№ Заказа / подзаказа для текущей записи.'
    }
  },
  {
    attachTo: {
      element:
        '[data-tour-id="ShippedGoodsTable-Column-ArtikulZakazaPodzakaza-2"]'
    },
    content: {
      title: 'Артикул заказа / подзаказа',
      description: 'Артикул заказа / подзаказа для текущей записи.'
    }
  },
  {
    attachTo: {
      element:
        '[data-tour-id="ShippedGoodsTable-Column-NaimenovanieZakazaPodzakaza-3"]'
    },
    content: {
      title: 'Наименование заказа / подзаказа',
      description: 'Наименование заказа / подзаказа для текущей записи.'
    }
  },
  {
    attachTo: {
      element:
        '[data-tour-id="ShippedGoodsTable-Column-NaimenovanieIzdeliya-4"]'
    },
    content: {
      title: 'Наименование изделия',
      description: 'Наименование изделия для текущей записи.'
    }
  },
  {
    attachTo: {
      element:
        '[data-tour-id="ShippedGoodsTable-Column-OtgruzhenoPoEtoiOtgruzke-5"]'
    },
    content: {
      title: 'Отгружено по этой отгрузке',
      description: 'Отгружено по этой отгрузке для текущей записи.'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="ShippedGoodsTable-Column-OtgruzhenoVsego-6"]'
    },
    content: {
      title: 'Отгружено всего',
      description: 'Отгружено всего для текущей записи.'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="ShippedGoodsTable-Column-OstavsheesyaKolVo-7"]'
    },
    content: {
      title: 'Оставшееся кол-во',
      description: 'Оставшееся кол-во для текущей записи.'
    }
  },
  {
    attachTo: {
      element:
        '[data-tour-id="ShippedGoodsTable-Column-DataFakticheskoiOtgruzki-8"]'
    },
    content: {
      title: 'Дата фактической отгрузки',
      description: 'Дата фактической отгрузки для текущей записи.'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="ShippedGoodsTable-Column-FioSborschika-9"]'
    },
    content: {
      title: 'ФИО сборщика',
      description: 'ФИО сборщика для текущей записи.'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="ShippedGoodsTable-Column-FioKontrol-10"]'
    },
    content: {
      title: 'ФИО контроль',
      description: 'ФИО контроль для текущей записи.'
    }
  }
];
