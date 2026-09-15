import type { TourStep } from '@/stores/onboarding';

/**
 * @title Создание детали
 * @type Страница
 */
export const addDetalTour: TourStep[] = [
  {
    attachTo: { element: '[data-tour-id="AddDetal-Main"]' },
    content: {
      title: 'Создание детали',
      description:
        'Страница для заполнения основных данных детали, характеристик детали, параметров заготовки, описания и файлов.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="AddDetal-Information"]' },
    content: {
      title: 'Основная информация',
      description:
        'Блок с обозначением, наименованием, служебными признаками и ответственным сотрудником.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="AddDetal-Information-Designation"]' },
    content: {
      title: 'Обозначение',
      description: 'Обозначение детали.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="AddDetal-Name"]' },
    content: {
      title: 'Наименование',
      description: 'Наименование детали.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="AddDetal-Information-Buttons"]' },
    content: {
      title: 'Действия с деталью',
      description:
        'Кнопки для перехода к технологическому процессу, себестоимости, принадлежности и истории изменений. При создании часть действий недоступна до сохранения детали.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="AddDetal-Attention"]' },
    content: {
      title: 'Выделить в поиске',
      description:
        'Признак, который визуально выделяет деталь в списках и поисковых результатах.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="AddDetal-SelectFilter-Responsible"]' },
    content: {
      title: 'Ответственный',
      description: 'Сотрудник, ответственный за ведение данных детали.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="AddDetal-Specification"]' },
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
    attachTo: { element: '[data-tour-id="AddDetal-Characteristic-Section"]' },
    content: {
      title: 'Характеристики детали',
      description:
        'Блок для заполнения характеристик детали, характеристик заготовки и параметров детали.'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="AddDetal-Characteristic-Thead-Name"]'
    },
    content: {
      title: 'Наименование',
      description: 'Наименование характеристики детали.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="AddDetal-Characteristic-Thead-Ez"]' },
    content: {
      title: 'ЕИ',
      description: 'Единица измерения характеристики детали'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="AddDetal-Characteristic-Thead-Znach"]'
    },
    content: {
      title: 'Значение',
      description: 'Значение характеристики детали.'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="AddDetal-Characteristic-Thead-DeleteBtn"]'
    },
    content: {
      title: 'Действия',
      description: 'Удаление добавленной характеристики детали.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="AddDetal-Characteristic-AddButton"]' },
    content: {
      title: 'Добавить',
      description: 'Добавляет новую характеристику детали.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="AddDetal-CharacteristicBlanks"]' },
    content: {
      title: 'Характеристики заготовки',
      description:
        'Параметры исходной заготовки, используемой для изготовления детали.'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="AddDetal-CharacteristicBlanks-Thead-Name"]'
    },
    content: {
      title: 'Наименование',
      description: 'Наименование характеристики заготовки.'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="AddDetal-CharacteristicBlanks-Thead-Ez"]'
    },
    content: {
      title: 'ЕИ',
      description: 'Единица измерения характеристики заготовки'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="AddDetal-CharacteristicBlanks-Thead-Znach"]'
    },
    content: {
      title: 'Значение',
      description:
        'Значение характеристики заготовки. Переменные значения задаются на детали при выборе заготовки.'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="AddDetal-CharacteristicBlanks-Thead-Recycle"]'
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
        '[data-tour-id="AddDetal-CharacteristicBlanks-Tbody-MaterialZag"]'
    },
    content: {
      title: 'Материал заготовки',
      description: 'Основной материал заготовки для детали.'
    }
  },
  {
    attachTo: {
      element:
        '[data-tour-id="AddDetal-CharacteristicBlanks-Tbody-SelectedMaterialName"]'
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
        '[data-tour-id="AddDetal-CharacteristicBlanks-MaterialZagZam-Title"]'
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
        '[data-tour-id="AddDetal-CharacteristicBlanks-MaterialZagZam-Name"]'
    },
    content: {
      title: 'Выбор заменителя',
      description: 'Выбор материала-заменителя для заготовки детали.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="AddDetal-Detail-Parameters"]' },
    content: {
      title: 'Параметры детали',
      description: 'Расчетные параметры детали.'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="AddDetal-Detail-Parameters-Thead-Name"]'
    },
    content: {
      title: 'Наименование',
      description: 'Наименование расчетного параметра детали.'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="AddDetal-Detail-Parameters-Thead-Ez"]'
    },
    content: {
      title: 'ЕИ',
      description: 'Единица измерения расчетного параметра детали'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="AddDetal-Detail-Parameters-Thead-Znach"]'
    },
    content: {
      title: 'Значение',
      description: 'Значение расчетного параметра детали.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="AddDetal-Editor-Description"]' },
    content: {
      title: 'Описание / Примечание',
      description: 'Описание детали или служебное примечание к ней.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="AddDetal-Specification-Media"]' },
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
      description: 'Отменяет создание детали и возвращает к базе продукции.'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="ButtonSaveAndCancel-Button-Sohranit-2"]'
    },
    content: {
      title: 'Сохранить',
      description: 'Сохраняет заполненные данные и создает деталь.'
    }
  }
];
