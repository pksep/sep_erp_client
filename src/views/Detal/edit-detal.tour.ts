import type { TourStep } from '@/stores/onboarding';

/**
 * @title Редактирование детали
 * @type Страница
 */
export const editDetalTour: TourStep[] = [
  {
    attachTo: { element: '[data-tour-id="EditDetal-Main"]' },
    content: {
      title: 'Редактирование детали',
      description:
        'Страница для изменения основных данных детали, характеристик детали, параметров заготовки, описания и файлов.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="EditDetal-Information"]' },
    content: {
      title: 'Основная информация',
      description:
        'Блок с обозначением, наименованием, служебными признаками и ответственным сотрудником.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="EditDetal-Information-Designation"]' },
    content: {
      title: 'Обозначение',
      description: 'Обозначение детали.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="EditDetal-Name"]' },
    content: {
      title: 'Наименование',
      description: 'Наименование детали.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="EditDetal-Information-Buttons"]' },
    content: {
      title: 'Действия с деталью',
      description:
        'Кнопки для открытия технологического процесса, себестоимости, принадлежности и истории изменений.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="EditDetal-Attention"]' },
    content: {
      title: 'Выделить в поиске',
      description:
        'Признак, который визуально выделяет деталь в списках и поисковых результатах.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="EditDetal-discontinued"]' },
    content: {
      title: 'Снято с производства',
      description:
        'Признак детали, которая больше не используется в производстве.'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="EditDetal-SelectFilter-Responsible"]'
    },
    content: {
      title: 'Ответственный',
      description: 'Сотрудник, ответственный за ведение данных детали.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="EditDetal-Specification"]' },
    content: {
      title: 'Спецификация',
      description:
        'Состав детали: расходные материалы, необходимые для изготовления.'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="Specification-Button-PolnayaSpecifikaciya-1"]'
    },
    content: {
      title: 'Полная спецификация',
      description: 'Открывает полный состав детали.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="Specification-Button-Dobavit-2"]' },
    content: {
      title: 'Добавить',
      description:
        'Открывает выбор расходных материалов для добавления в спецификацию.'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="TableSpecification-Column-Element-1"]'
    },
    content: {
      title: 'Номер',
      description: 'Номер строки или группы в таблице спецификации.'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="TableSpecification-Column-Oboznachenie-2"]'
    },
    content: {
      title: 'Обозначение',
      description: 'Обозначение сущности в спецификации.'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="TableSpecification-Column-Naimenovanie-3"]'
    },
    content: {
      title: 'Наименование',
      description: 'Наименование сущности в спецификации.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="TableSpecification-Column-Ei-4"]' },
    content: {
      title: 'ЕИ',
      description: 'Единица измерения'
    }
  },
  {
    attachTo: { element: '[data-tour-id="TableSpecification-Column-KolVo-5"]' },
    content: {
      title: 'Количество',
      description:
        'Количество сущностей, необходимое для изготовления одной единицы.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="EditDetal-Characteristic-Section"]' },
    content: {
      title: 'Характеристики детали',
      description:
        'Блок для редактирования характеристик детали, характеристик заготовки и параметров детали.'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="EditDetal-Characteristic-Thead-Name"]'
    },
    content: {
      title: 'Наименование',
      description: 'Наименование характеристики детали.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="EditDetal-Characteristic-Thead-Ez"]' },
    content: {
      title: 'ЕИ',
      description: 'Единица измерения характеристики детали'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="EditDetal-Characteristic-Thead-Znach"]'
    },
    content: {
      title: 'Значение',
      description: 'Значение характеристики детали.'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="EditDetal-Characteristic-Thead-DeleteBtn"]'
    },
    content: {
      title: 'Действия',
      description: 'Удаление добавленной характеристики детали.'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="EditDetal-Characteristic-AddButton"]'
    },
    content: {
      title: 'Добавить',
      description: 'Добавляет новую характеристику детали.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="EditDetal-CharacteristicBlanks"]' },
    content: {
      title: 'Характеристики заготовки',
      description:
        'Параметры исходной заготовки, используемой для изготовления детали.'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="EditDetal-CharacteristicBlanks-Thead-Name"]'
    },
    content: {
      title: 'Наименование',
      description: 'Наименование характеристики заготовки.'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="EditDetal-CharacteristicBlanks-Thead-Ez"]'
    },
    content: {
      title: 'ЕИ',
      description: 'Единица измерения характеристики заготовки'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="EditDetal-CharacteristicBlanks-Thead-Znach"]'
    },
    content: {
      title: 'Значение',
      description:
        'Значение характеристики заготовки. Переменные значения задаются на детали при выборе заготовки.'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="EditDetal-CharacteristicBlanks-Thead-Recycle"]'
    },
    content: {
      title: 'Действия',
      description:
        'Сброс выбранного материала или значения характеристики заготовки.'
    }
  },
  {
    attachTo: {
      element:
        '[data-tour-id="EditDetal-CharacteristicBlanks-Tbody-MaterialZag"]'
    },
    content: {
      title: 'Материал заготовки',
      description: 'Основной материал заготовки для детали.'
    }
  },
  {
    attachTo: {
      element:
        '[data-tour-id="EditDetal-CharacteristicBlanks-Tbody-SelectedMaterialName"]'
    },
    content: {
      title: 'Выбор материала заготовки',
      description:
        'Выбор материала, из которого изготавливается заготовка детали.'
    }
  },
  {
    attachTo: {
      element:
        '[data-tour-id="EditDetal-CharacteristicBlanks-MaterialZagZam-Title"]'
    },
    content: {
      title: 'Материал заготовки (заменитель)',
      description:
        'Материал, который можно использовать вместо основного материала заготовки.'
    }
  },
  {
    attachTo: {
      element:
        '[data-tour-id="EditDetal-CharacteristicBlanks-MaterialZagZam-Name"]'
    },
    content: {
      title: 'Выбор заменителя',
      description: 'Выбор материала-заменителя для заготовки детали.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="EditDetal-Detail-Parameters"]' },
    content: {
      title: 'Параметры детали',
      description: 'Расчетные параметры детали.'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="EditDetal-Detail-Parameters-Thead-Name"]'
    },
    content: {
      title: 'Наименование',
      description: 'Наименование расчетного параметра детали.'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="EditDetal-Detail-Parameters-Thead-Ez"]'
    },
    content: {
      title: 'ЕИ',
      description: 'Единица измерения расчетного параметра детали'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="EditDetal-Detail-Parameters-Thead-Znach"]'
    },
    content: {
      title: 'Значение',
      description: 'Значение расчетного параметра детали.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="EditDetal-Editor-Description"]' },
    content: {
      title: 'Описание / Примечание',
      description: 'Описание детали или служебное примечание к ней.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="EditDetal-Specification-Media"]' },
    content: {
      title: 'Медиа файлы',
      description:
        'Изображения, документы и другие вложения, связанные с сущностью.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="AttachFileComponent-DragAndDrop"]' },
    content: {
      title: 'Загрузка файлов',
      description: 'Добавляет файл с компьютера к сущности.'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="AttachFileComponent-Button-DobavitIzBazy-1"]'
    },
    content: {
      title: 'Добавить из базы',
      description: 'Открывает базу файлов для привязки документов.'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="ButtonSaveAndCancel-Button-Otmenit-1"]'
    },
    content: {
      title: 'Отменить',
      description: 'Отменяет изменения и возвращает к базе продукции.'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="ButtonSaveAndCancel-Button-Sohranit-2"]'
    },
    content: {
      title: 'Сохранить',
      description: 'Сохраняет изменения в карточке детали.'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="ButtonSaveAndCancel-Button-Arhiv-6"]'
    },
    content: {
      title: 'Архив',
      description: 'Перемещает деталь в архив после подтверждения действия.'
    }
  },
  {
    attachTo: {
      element:
        '[data-tour-id="ButtonSaveAndCancel-Button-SozdatKopirovaniem-7"]'
    },
    content: {
      title: 'Создать копированием',
      description: 'Создает новую карточку детали на основе текущих данных.'
    }
  }
];
