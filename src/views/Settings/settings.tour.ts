import { TourStep } from '@/stores/onboarding';

/**
 * @title Настройки
 * @type Страница
 */
export const settingsTour: TourStep[] = [
  {
    attachTo: { element: '#settings-header' },
    content: {
      title: 'Настройки',
      description: 'Здесь вы можете изменить настройки приложения и профиля.'
    }
  },
  {
    attachTo: { element: '[data-testid="SettingsPage-Link-Emploee"]' },
    content: {
      title: 'Сотрудники',
      description: 'Управление списком сотрудников, их ролями и доступами.'
    }
  },
  {
    attachTo: { element: '[data-testid="SettingsPage-Link-Edizm"]' },
    content: {
      title: 'Единицы измерения',
      description: 'Настройка единиц измерения для материалов и продукции.'
    }
  },
  {
    attachTo: { element: '[data-testid="SettingsPage-Link-Materials1"]' },
    content: {
      title: 'Заготовки',
      description: 'Управление справочником заготовок.'
    }
  },
  {
    attachTo: { element: '[data-testid="SettingsPage-Link-Materials2"]' },
    content: {
      title: 'Покупные',
      description: 'Справочник покупных материалов и комплектующих.'
    }
  },
  {
    attachTo: { element: '[data-testid="SettingsPage-Link-Materials3"]' },
    content: {
      title: 'Расходные материалы',
      description: 'Справочник расходных материалов.'
    }
  },
  {
    attachTo: { element: '[data-testid="SettingsPage-Link-Opertechproc"]' },
    content: {
      title: 'Технологические операции',
      description: 'Настройка операций для техпроцессов.'
    }
  },
  {
    attachTo: { element: '[data-testid="SettingsPage-Link-Instrosn"]' },
    content: {
      title: 'Инструмент и оснастка',
      description: 'Управление справочником инструментов.'
    }
  },
  {
    attachTo: { element: '[data-testid="SettingsPage-Link-Baseoborud"]' },
    content: {
      title: 'База оборудования',
      description: 'Справочник производственного оборудования.'
    }
  },
  {
    attachTo: { element: '[data-testid="SettingsPage-Link-Basetech"]' },
    content: {
      title: 'Непроизводственная техника и инвентарь',
      description: 'Справочник непроизводственного оборудования и инвентаря.'
    }
  },
  {
    attachTo: { element: '[data-testid="SettingsPage-Link-Diffsklad"]' },
    content: {
      title: 'Дефицит на складе',
      description: 'Управление настройками учёта дефицита на складе.'
    }
  },
  {
    attachTo: { element: '[data-testid="SettingsPage-Link-Uthetwtime"]' },
    content: {
      title: 'Учёт рабочего времени',
      description: 'Настройка параметров учёта рабочего времени сотрудников.'
    }
  },
  {
    attachTo: { element: '[data-testid="SettingsPage-Link-Rolesuser"]' },
    content: {
      title: 'Роли пользователей',
      description: 'Настройка прав доступа и ролей для пользователей системы.'
    }
  },
  {
    attachTo: { element: '[data-testid="SettingsPage-Link-Dolznuser"]' },
    content: {
      title: 'Должности сотрудников',
      description: 'Управление справочником должностей.'
    }
  },
  {
    attachTo: { element: '[data-testid="SettingsPage-Link-Pricehors"]' },
    content: {
      title: 'Стоимость нормо-часа',
      description: 'Настройка расценок за нормо-час работы.'
    }
  },
  {
    attachTo: { element: '[data-testid="SettingsPage-Link-Savebasedata"]' },
    content: {
      title: 'Общие настройки',
      description: 'Базовые настройки системы и резервное копирование.'
    }
  },
  {
    attachTo: { element: '[data-testid="SettingsPage-Link-Actions"]' },
    content: {
      title: 'История действий',
      description: 'Просмотр журнала действий пользователей в системе.'
    }
  }
];
