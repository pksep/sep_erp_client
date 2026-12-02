import type { TourStep } from '@/stores/onboarding';

/**
 * @title База оборудования
 * @type Страница
 */
export const baseOborudTour: TourStep[] = [
  {
    attachTo: { element: '[data-tour-id="BaseOborud-Main"]' },
    content: {
      title: 'База оборудования',
      description: 'Настройка типов и подтипов производственного оборудования.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="BaseOborud-TableType-Title"]' },
    content: {
      title: 'Тип',
      description:
        'Основная категория производственного оборудования. Выберите тип, чтобы увидеть его подтипы в правой таблице.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="BaseOborud-TableType-Search"]' },
    content: {
      title: 'Поиск по типу',
      description: 'Поиск по наименованию типа оборудования.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="BaseOborud-TableSubtype-Title"]' },
    content: {
      title: 'Подтип',
      description:
        'Уточняющая группа внутри типа. Если тип не выбран, в таблице доступны подтипы всех типов оборудования.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="BaseOborud-TableSubtype-Search"]' },
    content: {
      title: 'Поиск по подтипу',
      description: 'Поиск по наименованию подтипа оборудования.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="BaseOborud-Button-SozdatTip-1"]' },
    content: {
      title: 'Создать тип',
      description:
        'Открывает форму создания типа оборудования. Введите наименование и нажмите «Сохранить».'
    }
  },
  {
    attachTo: { element: '[data-tour-id="BaseOborud-Button-SozdatPodtip-2"]' },
    content: {
      title: 'Создать подтип',
      description:
        'Добавляет подтип к выбранному типу оборудования. Сначала выберите тип в левой таблице, затем введите наименование подтипа в форме и нажмите «Сохранить».'
    }
  },
  {
    attachTo: { element: '[data-tour-id="BaseOborud-Button-Redaktirovat-3"]' },
    content: {
      title: 'Редактировать',
      description:
        'Открывает форму изменения наименования. Если выбран подтип, редактируется он. Чтобы переименовать тип, оставьте выбранным только тип.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="BaseOborud-Button-Arhiv-4"]' },
    content: {
      title: 'Архив',
      description:
        'Переносит выбранный тип или подтип в архив после подтверждения. Вместе с типом архивируются его подтипы.'
    }
  }
];
