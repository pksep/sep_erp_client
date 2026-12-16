import type { TourStep } from '@/stores/onboarding';

/**
 * @title Редактирование проекта
 * @type Modal
 */
export const modalProjectEditTour: TourStep[] = [
  {
    attachTo: { element: '[data-tour-id="ModalProject-Edit"]' },
    content: {
      title: 'Редактирование проекта',
      description:
        'В этом окне можно изменить данные проекта, состав участников и правила работы с задачами.'
    },
    options: { overlay: { padding: 0 }, scrollToStep: { enabled: false } }
  },
  {
    attachTo: { element: '[data-tour-id="ModalProject-Administrator"]' },
    content: {
      title: 'Администратор',
      description: 'Создатель проекта, которому доступно управление им.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="ModalProject-CreatedDate"]' },
    content: {
      title: 'Дата создания',
      description: 'Дата, когда проект был создан.'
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
        'Метки, доступные в задачах проекта. По нажатию на тег открывается его редактирование.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="ModalProject-Button-Element-1"]' },
    content: {
      title: 'Удалить тег',
      description:
        'Убирает тег из списка после подтверждения. Изменение применяется при сохранении проекта.'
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
      description:
        'Дополнительные поля, которые появятся в задачах проекта после сохранения настроек.'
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
      description:
        'Убирает атрибут из списка. Изменение применяется при сохранении проекта.'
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
        'Настраивает создание задач, перенос между колонками и изменение атрибутов. Для отдельных досок можно задать свои правила.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="ModalProject-PermissionBoards"]' },
    content: {
      title: 'Доски',
      description:
        '«Все доски» открывает общие правила проекта. При выборе отдельной доски изменения относятся только к ней.'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="ModalProject-ResetBoardPermissions"]'
    },
    content: {
      title: 'Использовать правила проекта',
      description:
        'Убирает отдельные правила выбранной доски. После сохранения на ней действуют общие правила проекта.'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="ProjectTaskPermissionSettings-MoveTo"]'
    },
    content: {
      title: 'Может переносить в колонки',
      description:
        'Указывает, в какие колонки участники с этой ролью могут переносить задачи.'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="ProjectTaskPermissionSettings-MoveFrom"]'
    },
    content: {
      title: 'Может переносить из колонок',
      description:
        'Указывает, из каких колонок участники с этой ролью могут переносить задачи.'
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
        'Префикс в номерах задач проекта. Задаётся при создании проекта.'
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
        'Определяет, задачи из каких колонок считаются в работе на производстве. Без выбора учитывается статус «В работе».'
    }
  },
  {
    attachTo: { element: '[data-tour-id="ModalProject-Button-Otmenit-3"]' },
    content: {
      title: 'Отменить',
      description: 'Закрывает окно без сохранения изменений.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="ModalProject-Button-Sohranit-4"]' },
    content: {
      title: 'Сохранить',
      description: 'Сохраняет изменения проекта.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="ModalProject-Button-VArhiv-5"]' },
    content: {
      title: 'Архив',
      description: 'Переносит проект в архив после подтверждения.'
    }
  }
];
