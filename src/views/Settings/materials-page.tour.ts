import type { TourStep } from '@/stores/onboarding';

/**
 * @title Базы материалов
 * @type Страница
 */
export const materialsPageTour: TourStep[] = [
  {
    attachTo: { element: '[data-tour-id="MaterialsPage-Main"]' },
    content: {
      title: 'Базы материалов',
      description:
        'Настройка типов и подтипов материалов для заготовок, покупных деталей и расходных материалов.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="MaterialsPage-TableType-Title"]' },
    content: {
      title: 'Тип (Тип профиля заготовки)',
      description:
        'Основная категория в текущей базе материалов. Для заготовок тип задаёт профиль. Выберите тип, чтобы увидеть связанные с ним подтипы в правой таблице.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="MaterialsPage-TableType-Search"]' },
    content: {
      title: 'Поиск по типу',
      description: 'Поиск по наименованию типа материала в текущей базе.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="MaterialsPage-TableSubtype-Title"]' },
    content: {
      title: 'Подтип (Материал заготовки)',
      description:
        'Уточняющая группа материалов, которая может относиться к нескольким типам. Если тип не выбран, в таблице доступны подтипы всей текущей базы.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="MaterialsPage-TableSubtype-Search"]' },
    content: {
      title: 'Поиск по подтипу',
      description: 'Поиск по наименованию подтипа материала в текущей базе.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="MaterialsPage-Button-SozdatTip-1"]' },
    content: {
      title: 'Создать тип',
      description:
        'Введите наименование типа. Для материалов заготовок в форме также можно настроить характеристики и выбрать формулу расчёта массы. Нажмите «Сохранить».'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="MaterialsPage-Button-SozdatPodtip-2"]'
    },
    content: {
      title: 'Создать подтип',
      description:
        'Выберите тип в левой таблице и откройте форму создания подтипа. Введите наименование, проверьте список связанных типов и нажмите «Сохранить».'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="MaterialsPage-Button-Redaktirovat-3"]'
    },
    content: {
      title: 'Редактировать',
      description:
        'Открывает форму выбранного типа или подтипа. При изменении характеристик подтвердите их применение к связанным материалам.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="MaterialsPage-Button-Arhiv-4"]' },
    content: {
      title: 'Архив',
      description:
        'Переносит выбранный тип или подтип в архив после подтверждения. Подтип архивированного типа остаётся доступен, если он связан с другим действующим типом.'
    }
  }
];
