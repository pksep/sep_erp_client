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
        'Основная категория базы материалов. Для заготовок тип задаёт профиль. Выбор типа показывает его подтипы в правой таблице.'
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
        'Форма создания типа с полем наименования. Для материалов заготовок доступны характеристики и формула расчёта массы.'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="MaterialsPage-Button-SozdatPodtip-2"]'
    },
    content: {
      title: 'Создать подтип',
      description:
        'Открывает форму создания подтипа для типа, выбранного в левой таблице. В форме доступны наименование и связанные типы.'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="MaterialsPage-Button-Redaktirovat-3"]'
    },
    content: {
      title: 'Редактировать',
      description:
        'Открывает форму выбранного типа или подтипа. Применение изменений характеристик к связанным материалам требует подтверждения.'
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
