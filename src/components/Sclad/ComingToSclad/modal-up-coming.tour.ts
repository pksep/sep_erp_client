import type { TourStep } from '@/stores/onboarding';

/**
 * @title Накладная
 * @type Modal
 */
export const modalUpComingTour: TourStep[] = [
  {
    attachTo: {
      element: '[data-tour-id="ModalUpComing-Main"]'
    },
    content: {
      title: 'Накладная',
      description:
        'Состав сохранённого прихода на склад. Здесь можно проверить позиции, изменить вложения и примечание, распечатать накладную или выгрузить её позиции в Excel.'
    }
  },
  {
    attachTo: {
      element:
        '[data-tour-id="ModalUpComing-Main"] [data-tour-id="ModalUpComing-Provider"]'
    },
    content: {
      title: 'Поставщик',
      description:
        'Компания-поставщик либо производственное направление, от которого оформлен приход: сборка или металлообработка.'
    }
  },
  {
    attachTo: {
      element:
        '[data-tour-id="ModalUpComing-Main"] [data-tour-id="UpComingTable-Column-Oboznachenie-1"]'
    },
    content: {
      title: 'Обозначение',
      description: 'Обозначение оприходованной сущности.'
    }
  },
  {
    attachTo: {
      element:
        '[data-tour-id="ModalUpComing-Main"] [data-tour-id="UpComingTable-Column-Naimenovanie-2"]'
    },
    content: {
      title: 'Наименование',
      description:
        'Название оприходованной позиции. Двойной щелчок по строке открывает её карточку.'
    }
  },
  {
    attachTo: {
      element:
        '[data-tour-id="ModalUpComing-Main"] [data-tour-id="UpComingTable-Column-Tip-3"]'
    },
    content: {
      title: 'Тип',
      description: 'Категория оприходованной позиции.'
    }
  },
  {
    attachTo: {
      element:
        '[data-tour-id="ModalUpComing-Main"] [data-tour-id="UpComingTable-Column-Ei-4"]'
    },
    content: {
      title: 'ЕИ',
      description: 'Единица измерения количества в накладной.'
    }
  },
  {
    attachTo: {
      element:
        '[data-tour-id="ModalUpComing-Main"] [data-tour-id="UpComingTable-Column-KolVo-5"]'
    },
    content: {
      title: 'Кол-во',
      description: 'Количество позиции, оприходованное по этой накладной.'
    }
  },
  {
    attachTo: {
      element:
        '[data-tour-id="ModalUpComing-Main"] [data-tour-id="UpComingTable-Column-Primechanie-6"]'
    },
    content: {
      title: 'Примечание',
      description: 'Описание позиции, указанное в её карточке.'
    }
  },
  {
    attachTo: {
      element:
        '[data-tour-id="ModalUpComing-Main"] [data-tour-id="UpComingTable-Column-Summa-7"]'
    },
    content: {
      title: 'Сумма',
      description: 'Стоимость позиции, указанная в накладной, в рублях.'
    }
  },
  {
    attachTo: {
      element:
        '[data-tour-id="ModalUpComing-Main"] [data-tour-id="WaybillTemplateModal-Documents"]'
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
        '[data-tour-id="ModalUpComing-Main"] [data-tour-id="AttachFileComponent-Preview"]'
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
        '[data-tour-id="ModalUpComing-Main"] [data-tour-id="TableDocument-Column-Element-1"]'
    },
    content: {
      title: '№',
      description: 'Порядковый номер прикреплённого файла.'
    }
  },
  {
    attachTo: {
      element:
        '[data-tour-id="ModalUpComing-Main"] [data-tour-id="TableDocument-Column-Faily-2"]'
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
        '[data-tour-id="ModalUpComing-Main"] [data-tour-id="TableDocument-Column-Stolbec3-3"]'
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
        '[data-tour-id="ModalUpComing-Main"] [data-tour-id="TableDocument-Button-Pechat-1"]'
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
        '[data-tour-id="ModalUpComing-Main"] [data-tour-id="TableDocument-Button-Udalit-2"]'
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
        '[data-tour-id="ModalUpComing-Main"] [data-tour-id="AttachFileComponent-DragAndDrop"]'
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
        '[data-tour-id="ModalUpComing-Main"] [data-tour-id="AttachFileComponent-Button-DobavitIzBazy-1"]'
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
        '[data-tour-id="ModalUpComing-Main"] [data-tour-id="WaybillTemplateModal-Field-Pole1-1"]'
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
        '[data-tour-id="ModalUpComing-Main"] [data-tour-id="ModalUpComing-Button-Otmenit-1"]'
    },
    content: {
      title: 'Отменить',
      description:
        'Закрывает накладную без сохранения изменений примечания и вложений.'
    }
  },
  {
    attachTo: {
      element:
        '[data-tour-id="ModalUpComing-Main"] [data-tour-id="ModalUpComing-Button-Sohranit-2"]'
    },
    content: {
      title: 'Сохранить',
      description:
        'Сохраняет изменения примечания и прикреплённых документов. Количество и состав прихода в этом окне не редактируются.'
    }
  },
  {
    attachTo: {
      element:
        '[data-tour-id="ModalUpComing-Main"] [data-tour-id="ModalUpComing-Button-Pechat-3"]'
    },
    content: {
      title: 'Печать',
      description:
        'Открывает печать накладной с её позициями, вложениями и примечанием.'
    }
  },
  {
    attachTo: {
      element:
        '[data-tour-id="ModalUpComing-Main"] [data-tour-id="ModalUpComing-Excel"]'
    },
    content: {
      title: 'Экспорт в Excel',
      description:
        'Экспортирует данные таблицы в Excel. Откройте «Выбор столбцов», отметьте нужные столбцы и нажмите «Экспортировать». Файл появится в загрузках.'
    }
  }
];
