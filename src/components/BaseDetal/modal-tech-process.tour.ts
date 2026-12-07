import type { TourStep } from '@/stores/onboarding';

const modalSelector = '[data-tour-id="ModalTechProcess-Main"]';

/**
 * @title Технологический процесс
 * @type Modal
 */
export const modalTechProcessTour: TourStep[] = [
  {
    attachTo: {
      element: `${modalSelector} [data-tour-id="ModalTechProcess-Heading"]`
    },
    content: {
      title: 'Технологический процесс',
      description:
        'Здесь указан порядок выполнения операций для детали, сборочной единицы или изделия, нормы времени и ресурсы для каждой операции.'
    }
  },
  {
    attachTo: {
      element: `${modalSelector} [data-tour-id="ModalTechProcess-Column-Stolbec1-1"]`
    },
    content: {
      title: 'Порядок операций',
      description:
        'Чтобы изменить порядок, перетащите строку за значок в первом столбце. У изделий и сборочных единиц первая операция остаётся на своём месте.'
    }
  },
  {
    attachTo: {
      element: `${modalSelector} [data-tour-id="ModalTechProcess-Column-Element-2"]`
    },
    content: {
      title: '№',
      description: 'Порядковый номер операции в технологическом процессе.'
    }
  },
  {
    attachTo: {
      element: `${modalSelector} [data-tour-id="ModalTechProcess-Column-NaimenovanieOperacii-3"]`
    },
    content: {
      title: 'Наименование операции',
      description:
        'Название выполняемой операции. Нажмите на строку, чтобы выбрать операцию.'
    }
  },
  {
    attachTo: {
      element: `${modalSelector} [data-tour-id="ModalTechProcess-Column-PodgotovitelnoeVremyaNM-4"]`
    },
    content: {
      title: 'Подготовительное время, н.м.',
      description: 'Норма времени на подготовку к операции.'
    }
  },
  {
    attachTo: {
      element: `${modalSelector} [data-tour-id="ModalTechProcess-Column-VspomogatelnoeVremyaNM-5"]`
    },
    content: {
      title: 'Вспомогательное время, н.м.',
      description:
        'Норма времени на вспомогательные действия при выполнении операции.'
    }
  },
  {
    attachTo: {
      element: `${modalSelector} [data-tour-id="ModalTechProcess-Column-OsnovnoeVremyaNM-6"]`
    },
    content: {
      title: 'Основное время, н.м.',
      description: 'Норма времени на основную работу по операции.'
    }
  },
  {
    attachTo: {
      element: `${modalSelector} [data-tour-id="ModalTechProcess-Column-TrebuemoeOborudovanie-7"]`
    },
    content: {
      title: 'Требуемое оборудование',
      description:
        'Оборудование, необходимое для выполнения операции. При нажатии на название открывается карточка оборудования.'
    }
  },
  {
    attachTo: {
      element: `${modalSelector} [data-tour-id="ModalTechProcess-Column-TrebuemyiInstrument-8"]`
    },
    content: {
      title: 'Требуемый инструмент',
      description:
        'Инструменты, необходимые для выполнения операции. При нажатии на название открывается карточка инструмента.'
    }
  },
  {
    attachTo: {
      element: `${modalSelector} [data-tour-id="ModalTechProcess-Column-Osnastka-9"]`
    },
    content: {
      title: 'Оснастка',
      description:
        'Приспособления, используемые при выполнении операции. При нажатии на название открывается карточка оснастки.'
    }
  },
  {
    attachTo: {
      element: `${modalSelector} [data-tour-id="ModalTechProcess-Column-MeritelnyiInstrument-10"]`
    },
    content: {
      title: 'Мерительный инструмент',
      description:
        'Инструменты для измерений и контроля при выполнении операции. При нажатии на название открывается карточка мерительного инструмента.'
    }
  },
  {
    attachTo: {
      element: `${modalSelector} [data-tour-id="ModalTechProcess-Button-DobavitOperaciyu-1"]`
    },
    content: {
      title: 'Добавить операцию',
      description:
        'Открывает форму новой операции. Укажите её тип, время и необходимые ресурсы.'
    }
  },
  {
    attachTo: {
      element: `${modalSelector} [data-tour-id="ModalTechProcess-Button-Redaktirovat-2"]`
    },
    content: {
      title: 'Редактировать',
      description: 'Открывает форму редактирования выбранной операции.'
    }
  },
  {
    attachTo: {
      element: `${modalSelector} [data-tour-id="ModalTechProcess-Button-Arhiv-3"]`
    },
    content: {
      title: 'Архив',
      description:
        'Переносит выбранную операцию в архив после подтверждения. Первую операцию изделия или сборочной единицы архивировать нельзя.'
    }
  },
  {
    attachTo: {
      element: `${modalSelector} [data-tour-id="ModalTechProcess-UpdateRestriction"]`
    },
    content: {
      title: 'Ограничение редактирования',
      description:
        'Пока деталь, сборочная единица или изделие находится в производственном задании, добавление, перетаскивание и архивация операций недоступны.'
    }
  },
  {
    attachTo: {
      element: `${modalSelector} [data-tour-id="ModalTechProcess-Media"]`
    },
    content: {
      title: 'Медиа файлы',
      description:
        'В этом блоке можно просмотреть прикреплённые файлы. Нажмите на строку файла, чтобы переключить превью.'
    }
  },
  {
    attachTo: {
      element: `${modalSelector} [data-tour-id="TableDocument-Column-Element-1"]`
    },
    content: {
      title: '№ файла',
      description: 'Порядковый номер файла в списке вложений.'
    }
  },
  {
    attachTo: {
      element: `${modalSelector} [data-tour-id="TableDocument-Column-Faily-2"]`
    },
    content: {
      title: 'Файлы',
      description: 'Нажмите на название, чтобы открыть карточку файла.'
    }
  },
  {
    attachTo: {
      element: `${modalSelector} [data-tour-id="TableDocument-Column-Stolbec3-3"]`
    },
    content: {
      title: 'Выбор файлов для печати',
      description:
        'Отметьте нужные PDF или изображения. Флажок в заголовке отмечает все файлы, доступные для печати.'
    }
  },
  {
    attachTo: {
      element: `${modalSelector} [data-tour-id="TableDocument-Button-Pechat-1"]`
    },
    content: {
      title: 'Печать файлов',
      description: 'Открывает печать отмеченных файлов.'
    }
  },
  {
    attachTo: {
      element: `${modalSelector} [data-tour-id="ModalTechProcess-Field-VveditePrimechanie-1"]`
    },
    content: {
      title: 'Описание / Примечание',
      description:
        'Описание технологического процесса или служебное примечание к нему.'
    }
  },
  {
    attachTo: {
      element: `${modalSelector} [data-tour-id="ModalTechProcess-Button-IstoriyaIzmenenii-4"]`
    },
    content: {
      title: 'История изменений',
      description: 'Открывает журнал изменений технологического процесса.'
    }
  },
  {
    attachTo: {
      element: `${modalSelector} [data-tour-id="ModalTechProcess-Button-Otmenit-5"]`
    },
    content: {
      title: 'Отменить',
      description:
        'Закрывает окно. Если вы изменили порядок операций или примечание, потребуется подтвердить выход.'
    }
  },
  {
    attachTo: {
      element: `${modalSelector} [data-tour-id="ModalTechProcess-Button-Sohranit-6"]`
    },
    content: {
      title: 'Сохранить',
      description:
        'Сохраняет список операций, их порядок и примечание. В списке должна быть хотя бы одна операция.'
    }
  },
  {
    attachTo: {
      element: `${modalSelector} [data-tour-id="ModalTechProcess-Button-Pechat-7"]`
    },
    content: {
      title: 'Печать технологического процесса',
      description:
        'Откройте «Выбор столбцов», отметьте нужные столбцы и нажмите «Печать». Если список операций изменился, сначала сохраните технологический процесс.'
    }
  },
  {
    attachTo: {
      element: `${modalSelector} [data-tour-id="ModalTechProcess-Button-ExcelExport"]`
    },
    content: {
      title: 'Экспорт в Excel',
      description:
        'Экспортирует таблицу сохранённого технологического процесса. Откройте «Выбор столбцов», отметьте нужные столбцы и нажмите «Экспортировать». Файл появится в загрузках.'
    }
  }
];
