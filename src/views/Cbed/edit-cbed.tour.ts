import type { TourStep } from '@/stores/onboarding';

/**
 * @title Редактирование сборочной единицы
 * @type Страница
 */
export const editCbedTour: TourStep[] = [
  {
    attachTo: { element: '[data-tour-id="EditCbed-Main"]' },
    content: {
      title: 'Редактирование сборочной единицы',
      description:
        'Страница для изменения основных данных сборочной единицы, спецификации, характеристик, параметров, описания и файлов.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="Creator-Information"]' },
    content: {
      title: 'Основная информация',
      description:
        'Блок с обозначением, наименованием, служебными признаками и ответственным сотрудником.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="Creator-Information-Designation"]' },
    content: {
      title: 'Обозначение',
      description: 'Обозначение сборочной единицы.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="Creator-Name"]' },
    content: {
      title: 'Наименование',
      description: 'Наименование сборочной единицы.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="Creator-Information-Buttons"]' },
    content: {
      title: 'Действия со сборочной единицей',
      description:
        'Кнопки для открытия технологического процесса, себестоимости, принадлежности и истории изменений.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="Creator-Attention"]' },
    content: {
      title: 'Выделить в поиске',
      description:
        'Признак, который визуально выделяет сборочную единицу в списках и поисковых результатах.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="Creator-discontinued"]' },
    content: {
      title: 'Снято с производства',
      description:
        'Признак сборочной единицы, которая больше не используется в производстве.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="Creator-SelectFilter-Responsible"]' },
    content: {
      title: 'Ответственный',
      description:
        'Сотрудник, ответственный за ведение данных сборочной единицы.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="Creator-Specification"]' },
    content: {
      title: 'Спецификация',
      description:
        'Состав сборочной единицы: дочерние сборки, детали, покупные детали и материалы, необходимые для изготовления.'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="Specification-Button-PolnayaSpecifikaciya-1"]'
    },
    content: {
      title: 'Полная спецификация',
      description: 'Открывает полный состав сборочной единицы.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="Specification-Button-Dobavit-2"]' },
    content: {
      title: 'Добавить',
      description:
        'Открывает выбор типа сущности для добавления в спецификацию.'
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
    attachTo: { element: '[data-tour-id="Creator-Characteristic"]' },
    content: {
      title: 'Характеристики',
      description: 'Блок для редактирования характеристик сборочной единицы.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="Creator-Detail-Characteristics"]' },
    content: {
      title: 'Параметры',
      description: 'Расчетные параметры сборочной единицы.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="Creator-Editor-Description"]' },
    content: {
      title: 'Описание / Примечание',
      description: 'Описание сборочной единицы или служебное примечание к ней.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="Creator-Specification-Media"]' },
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
      description: 'Сохраняет изменения в карточке сборочной единицы.'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="ButtonSaveAndCancel-Button-Arhiv-6"]'
    },
    content: {
      title: 'Архив',
      description:
        'Перемещает сборочную единицу в архив после подтверждения действия.'
    }
  },
  {
    attachTo: {
      element:
        '[data-tour-id="ButtonSaveAndCancel-Button-SozdatKopirovaniem-7"]'
    },
    content: {
      title: 'Создать копированием',
      description:
        'Создает новую карточку сборочной единицы на основе текущих данных.'
    }
  }
];
