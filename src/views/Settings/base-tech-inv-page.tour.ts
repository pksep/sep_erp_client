import type { TourStep } from '@/stores/onboarding';

/**
 * @title База непроизводственной техники и инвентаря
 * @type Страница
 */
export const baseTechInvPageTour: TourStep[] = [
  {
    attachTo: { element: '[data-tour-id="BaseTechInvPage-Main"]' },
    content: {
      title: 'База непроизводственной техники и инвентаря',
      description:
        'Настройка типов и подтипов непроизводственной техники и инвентаря.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="BaseTechInvPage-TableType-Title"]' },
    content: {
      title: 'Тип',
      description:
        'Основная категория техники и инвентаря, например офисная техника или мебель. Выберите тип, чтобы увидеть его подтипы в правой таблице.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="BaseTechInvPage-TableType-Search"]' },
    content: {
      title: 'Поиск по типу',
      description: 'Поиск по наименованию типа техники или инвентаря.'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="BaseTechInvPage-TableSubtype-Title"]'
    },
    content: {
      title: 'Подтип',
      description:
        'Уточняющая группа внутри типа, например мониторы для офисной техники. Если тип не выбран, в таблице доступны подтипы всех типов.'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="BaseTechInvPage-TableSubtype-Search"]'
    },
    content: {
      title: 'Поиск по подтипу',
      description: 'Поиск по наименованию подтипа техники или инвентаря.'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="BaseTechInvPage-Button-SozdatTip-1"]'
    },
    content: {
      title: 'Создать тип',
      description:
        'Открывает форму создания типа. Введите наименование и нажмите «Сохранить».'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="BaseTechInvPage-Button-SozdatPodtip-2"]'
    },
    content: {
      title: 'Создать подтип',
      description:
        'Добавляет подтип к выбранному типу техники или инвентаря. Сначала выберите тип в левой таблице, затем введите наименование подтипа в форме и нажмите «Сохранить».'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="BaseTechInvPage-Button-Redaktirovat-3"]'
    },
    content: {
      title: 'Редактировать',
      description:
        'Открывает форму изменения наименования. Если выбран подтип, редактируется он. Чтобы переименовать тип, оставьте выбранным только тип.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="BaseTechInvPage-Button-Arhiv-4"]' },
    content: {
      title: 'Архив',
      description:
        'Переносит выбранный тип или подтип в архив после подтверждения. Вместе с типом архивируются его подтипы.'
    }
  }
];
