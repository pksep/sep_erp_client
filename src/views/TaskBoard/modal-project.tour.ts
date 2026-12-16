import type { TourStep } from '@/stores/onboarding';

/**
 * @title Создание проекта
 * @type Modal
 */
export const modalProjectTour: TourStep[] = [
  {
    attachTo: { element: '[data-tour-id="ModalProject-Main"]' },
    content: {
      title: 'Создание проекта',
      description:
        'В этой форме задаются наименование, участники и правила работы с задачами нового проекта.'
    },
    options: { overlay: { padding: 0 }, scrollToStep: { enabled: false } }
  },
  {
    attachTo: { element: '[data-tour-id="ModalProject-Administrator"]' },
    content: {
      title: 'Администратор',
      description: 'Создатель проекта становится его администратором.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="ModalProject-CreatedDate"]' },
    content: {
      title: 'Дата создания',
      description: 'Дата создания проекта указывается автоматически.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="ModalProject-Name"]' },
    content: {
      title: 'Наименование',
      description:
        'Обязательное название, под которым проект отображается в списке проектов.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="ModalProject-Members"]' },
    content: {
      title: 'Участники',
      description: 'Список сотрудников, которым открыт доступ к проекту.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="ModalProject-Tags"]' },
    content: {
      title: 'Теги',
      description:
        'Метки, которые будут доступны в задачах нового проекта. По нажатию на тег открывается его редактирование.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="ModalProject-Button-Element-1"]' },
    content: {
      title: 'Удалить тег',
      description: 'Убирает тег из списка после подтверждения.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="ModalProject-Button-DobavitTeg-2"]' },
    content: {
      title: 'Добавить тег',
      description: 'Открывает форму создания тега.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="ModalProject-Attributes"]' },
    content: {
      title: 'Атрибуты',
      description: 'Дополнительные поля для задач нового проекта.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="ModalProject-AttributeType"]' },
    content: {
      title: 'Атрибут',
      description: 'Определяет, какие значения можно указать в поле задачи.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="ModalProject-AttributeName"]' },
    content: {
      title: 'Наименование атрибута',
      description: 'Название дополнительного поля в карточке задачи.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="ModalProject-RemoveAttribute"]' },
    content: {
      title: 'Удалить атрибут',
      description: 'Убирает атрибут из списка полей нового проекта.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="ModalProject-AddAttribute"]' },
    content: {
      title: 'Добавить атрибут',
      description:
        'Добавляет строку для настройки типа и наименования нового поля задачи.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="ModalProject-Description"]' },
    content: {
      title: 'Описание проекта',
      description: 'Описание проекта или служебное примечание к нему.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="ModalProject-Permissions"]' },
    content: {
      title: 'Разрешения для проекта',
      description:
        'Настраивает создание задач, перенос между колонками и изменение атрибутов.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="ModalProject-PermissionBoards"]' },
    content: {
      title: 'Доски',
      description:
        'При создании проекта задаются общие правила для всех досок. Правила отдельных досок настраиваются после их создания.'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="ProjectTaskPermissionSettings-MoveTo"]'
    },
    content: {
      title: 'Может переносить в колонки',
      description:
        'Указывает, в какие колонки участники с этой ролью могут переносить задачи. Конкретные колонки доступны после создания досок.'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="ProjectTaskPermissionSettings-MoveFrom"]'
    },
    content: {
      title: 'Может переносить из колонок',
      description:
        'Указывает, из каких колонок участники с этой ролью могут переносить задачи. Конкретные колонки доступны после создания досок.'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="ProjectTaskPermissionSettings-EditAttributes"]'
    },
    content: {
      title: 'Можно менять атрибуты',
      description: 'Разрешает участникам с этой ролью изменять атрибуты задачи.'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="ProjectTaskPermissionSettings-CreateTasks"]'
    },
    content: {
      title: 'Кто может создавать задачи',
      description:
        'Задаёт список участников, которым разрешено создавать задачи.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="ModalProject-Settings"]' },
    content: {
      title: 'Дополнительные настройки',
      description:
        'Содержит ключ проекта и настройки отображения задач на производстве.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="ModalProject-Prefix"]' },
    content: {
      title: 'Ключ проекта',
      description:
        'Формируется автоматически из наименования проекта и используется в номерах его задач.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="ModalProject-ShowInProduction"]' },
    content: {
      title: 'Отображать на производстве',
      description:
        'Включает показ задач проекта в загрузке исполнителей на производстве.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="ModalProject-ProductionColumns"]' },
    content: {
      title: 'Колонки «В работе» для производства',
      description:
        'Выбор конкретных колонок доступен после создания проекта и его досок.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="ModalProject-Button-Otmenit-3"]' },
    content: {
      title: 'Отменить',
      description: 'Закрывает форму без создания проекта.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="ModalProject-Create"]' },
    content: {
      title: 'Создать',
      description:
        'Создаёт проект с указанными настройками. Для создания обязательны наименование проекта, а также тип и наименование каждого добавленного атрибута.'
    }
  }
];
