import tourActionDescriptions from '@/extensions/tour-action-descriptions.json';
import type { TourStep } from '@/stores/onboarding';

/**
 * @title Операции по ПЗ
 * @type Modal
 */
export const modalOperationByPtTour: TourStep[] = [
  {
    attachTo: { element: '[data-tour-id="ModalOperationByPt-Main"]' },
    content: {
      title: 'Операции по ПЗ',
      description: 'В карточке показаны операции производственного задания.'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="ModalOperationByPt-Filter-Vybrat-1"]'
    },
    content: {
      title: 'Выбрать',
      description: 'Выбор записи для дальнейшего действия.'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="ModalOperationByPt-Button-Deistvie1-1"]'
    },
    content: {
      title: 'Действие 1',
      description: 'Выполняет действие «Действие 1».'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="ModalOperationByPt-Button-Vybrat-2"]'
    },
    content: {
      title: 'Выбрать',
      description: 'Выбор записи для дальнейшего действия.'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="ModalOperationByPt-Filter-Vybrat-2"]'
    },
    content: {
      title: 'Выбрать',
      description: 'Выбор записи для дальнейшего действия.'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="ModalOperationByPt-Button-Deistvie3-3"]'
    },
    content: {
      title: 'Действие 3',
      description: 'Выполняет действие «Действие 3».'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="ModalOperationByPt-Button-Vybrat-4"]'
    },
    content: {
      title: 'Выбрать',
      description: 'Выбор записи для дальнейшего действия.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="ModalOperationByPt-Column-Pz-1"]' },
    content: {
      title: '№ ПЗ',
      description: '№ ПЗ для текущей записи.'
    }
  },
  {
    attachTo: {
      element:
        '[data-tour-id="ModalOperationByPt-Column-VremyaNaIzgotovlenieChMin-2"]'
    },
    content: {
      title: 'Время на изготовление чч:мм',
      description: 'Время на изготовление чч:мм для текущей записи.'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="ModalOperationByPt-Column-OsnovnoeVremya-3"]'
    },
    content: {
      title: 'Основное время',
      description: 'Основное время для текущей записи.'
    }
  },
  {
    attachTo: {
      element:
        '[data-tour-id="ModalOperationByPt-Column-RaschetnayaDataIzgotovleniyaNaPredOperaciyu-4"]'
    },
    content: {
      title: 'Расчётная дата изготовления на пред. операцию',
      description:
        'Расчётная дата изготовления на пред. операцию для текущей записи.'
    }
  },
  {
    attachTo: {
      element:
        '[data-tour-id="ModalOperationByPt-Column-NachaloRabotPoOperacii-5"]'
    },
    content: {
      title: 'Начало работ по операции',
      description: 'Начало работ по операции для текущей записи.'
    }
  },
  {
    attachTo: {
      element:
        '[data-tour-id="ModalOperationByPt-Column-DataTrebuemoiGotovnostiNaOperaciyu-6"]'
    },
    content: {
      title: 'Дата требуемой готовности на операцию',
      description: 'Дата требуемой готовности на операцию для текущей записи.'
    }
  },
  {
    attachTo: {
      element:
        '[data-tour-id="ModalOperationByPt-Column-RaschetnayaDataIzgotovleniyaNaOperaciyu-7"]'
    },
    content: {
      title: 'Расчётная дата изготовления на операцию',
      description: 'Расчётная дата изготовления на операцию для текущей записи.'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="ModalOperationByPt-Button-Zakryt-5"]'
    },
    content: {
      title: 'Закрыть',
      description: 'Закрытие окна.'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="ModalTechProcess-Column-Stolbec1-1"]'
    },
    content: {
      title: 'Служебный столбец',
      description:
        'Выбор записи или доступ к дополнительным действиям со строкой.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="ModalTechProcess-Column-Element-2"]' },
    content: {
      title: '№',
      description: 'Порядковый номер строки в таблице.'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="ModalTechProcess-Column-NaimenovanieOperacii-3"]'
    },
    content: {
      title: 'Наименование операции',
      description: 'Наименование операции для текущей записи.'
    }
  },
  {
    attachTo: {
      element:
        '[data-tour-id="ModalTechProcess-Column-PodgotovitelnoeVremyaNM-4"]'
    },
    content: {
      title: 'Подготовительное время, н.м.',
      description: 'Подготовительное время, н.м. для текущей записи.'
    }
  },
  {
    attachTo: {
      element:
        '[data-tour-id="ModalTechProcess-Column-VspomogatelnoeVremyaNM-5"]'
    },
    content: {
      title: 'Вспомогательное время, н.м.',
      description: 'Вспомогательное время, н.м. для текущей записи.'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="ModalTechProcess-Column-OsnovnoeVremyaNM-6"]'
    },
    content: {
      title: 'Основное время, н.м.',
      description: 'Основное время, н.м. для текущей записи.'
    }
  },
  {
    attachTo: {
      element:
        '[data-tour-id="ModalTechProcess-Column-TrebuemoeOborudovanie-7"]'
    },
    content: {
      title: 'Требуемое оборудование',
      description: 'Требуемое оборудование для текущей записи.'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="ModalTechProcess-Column-TrebuemyiInstrument-8"]'
    },
    content: {
      title: 'Требуемый инструмент',
      description: 'Требуемый инструмент для текущей записи.'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="ModalTechProcess-Column-Osnastka-9"]'
    },
    content: {
      title: 'Оснастка',
      description: 'Оснастка для текущей записи.'
    }
  },
  {
    attachTo: {
      element:
        '[data-tour-id="ModalTechProcess-Column-MeritelnyiInstrument-10"]'
    },
    content: {
      title: 'Мерительный инструмент',
      description: 'Мерительный инструмент для текущей записи.'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="ModalTechProcess-Button-DobavitOperaciyu-1"]'
    },
    content: {
      title: 'Добавить операцию',
      description: 'Выполняет действие «Добавить операцию».'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="ModalTechProcess-Button-Redaktirovat-2"]'
    },
    content: {
      title: 'Редактировать',
      description:
        'Редактирование выбранного заказа. Требуется выбор позиции в таблице.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="ModalTechProcess-Button-Arhiv-3"]' },
    content: {
      title: 'Архив',
      description: 'Перемещение завершенных заданий в архив.'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="ModalTechProcess-Field-VveditePrimechanie-1"]'
    },
    content: {
      title: 'Описание/Примечание',
      description:
        'Описание технологического процесса или служебное примечание к нему.'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="ModalTechProcess-Button-IstoriyaIzmenenii-4"]'
    },
    content: {
      title: 'История изменений',
      description: 'Выполняет действие «История изменений».'
    }
  },
  {
    attachTo: { element: '[data-tour-id="ModalTechProcess-Button-Otmenit-5"]' },
    content: {
      title: 'Отменить',
      description: 'Закрытие без сохранения изменений.'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="ModalTechProcess-Button-Sohranit-6"]'
    },
    content: {
      title: 'Сохранить',
      description: 'Сохранение внесённых изменений.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="ModalTechProcess-Button-Pechat-7"]' },
    content: {
      title: 'Печать',
      description: `${tourActionDescriptions.printWithColumns} Доступно после сохранения изменений технологического процесса.`
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="AttachFileComponent-Button-DobavitIzBazy-1"]'
    },
    content: {
      title: 'Добавить из базы',
      description: 'Выполняет действие «Добавить из базы».'
    }
  },
  {
    attachTo: { element: '[data-tour-id="TableDocument-Column-Element-1"]' },
    content: {
      title: '№',
      description: 'Порядковый номер строки в таблице.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="TableDocument-Column-Faily-2"]' },
    content: {
      title: 'Файлы',
      description: 'Файлы, прикреплённые к текущей записи.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="TableDocument-Column-Stolbec3-3"]' },
    content: {
      title: 'Служебный столбец',
      description:
        'Выбор записи или доступ к дополнительным действиям со строкой.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="TableDocument-Button-Pechat-1"]' },
    content: {
      title: 'Печать',
      description: tourActionDescriptions.printSelectedFiles
    }
  },
  {
    attachTo: { element: '[data-tour-id="TableDocument-Button-Udalit-2"]' },
    content: {
      title: 'Удалить',
      description: 'Удаление выбранной записи.'
    }
  },
  {
    attachTo: {
      element:
        '[data-tour-id="ModalInstrumentInformation-Button-PolnayaInformaciya-1"]'
    },
    content: {
      title: 'Полная информация',
      description: 'Выполняет действие «Полная информация».'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="ModalInstrumentInformation-Field-Otsutstvuet-1"]'
    },
    content: {
      title: 'Отсутствует',
      description: 'Поле «Отсутствует».'
    }
  },
  {
    attachTo: {
      element:
        '[data-tour-id="ModalInstrumentInformation-Button-IstoriyaIzmenenii-2"]'
    },
    content: {
      title: 'История изменений',
      description: 'Выполняет действие «История изменений».'
    }
  },
  {
    attachTo: { element: '[data-tour-id="GeneralTableProvider-Column-Inn-1"]' },
    content: {
      title: 'ИНН',
      description: 'Идентификационный номер налогоплательщика.'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="GeneralTableProvider-Column-Naimenovanie-2"]'
    },
    content: {
      title: 'Наименование',
      description: 'Наименование детали'
    }
  },
  {
    attachTo: { element: '[data-tour-id="OperationByPTTable-Column-Pz-1"]' },
    content: {
      title: '№ ПЗ',
      description: '№ ПЗ для текущей записи.'
    }
  },
  {
    attachTo: {
      element:
        '[data-tour-id="OperationByPTTable-Column-NaimenovanieOperacii-2"]'
    },
    content: {
      title: 'Наименование операции',
      description: 'Наименование операции для текущей записи.'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="OperationByPTTable-Column-User"]'
    },
    content: {
      title: 'Исполнитель',
      description:
        'Исполнитель операции или её доли. Можно выбрать любого сотрудника; привязанные к типу операции отмечены зелёным кружком.'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="OperationByPTTable-Column-Stolbec3-3"]'
    },
    content: {
      title: 'Оборудование',
      description:
        'Оборудование операции или её доли. Можно выбрать любое оборудование; привязанное к типу операции отмечено зелёным кружком.'
    }
  },
  {
    attachTo: {
      element:
        '[data-tour-id="OperationByPTTable-Column-VremyaVypolneniya1ShtChMin-4"]'
    },
    content: {
      title: 'Время выполнения 1 шт чч:мм',
      description: 'Время выполнения 1 шт чч:мм для текущей записи.'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="OperationByPTTable-Column-SdelanoPoPz-5"]'
    },
    content: {
      title: 'Сделано по ПЗ',
      description: 'Сделано по ПЗ для текущей записи.'
    }
  },
  {
    attachTo: {
      element:
        '[data-tour-id="OperationByPTTable-Column-RaschetnoeNachaloRabot-6"]'
    },
    content: {
      title: 'Расчетное начало работ',
      description: 'Расчетное начало работ для текущей записи.'
    }
  },
  {
    attachTo: {
      element:
        '[data-tour-id="OperationByPTTable-Column-NachaloRabotPoOperacii-7"]'
    },
    content: {
      title: 'Начало работ по операции',
      description: 'Начало работ по операции для текущей записи.'
    }
  },
  {
    attachTo: {
      element:
        '[data-tour-id="OperationByPTTable-Column-RaschetnayaDataIzgotovleniyaNaOperaciyuNaOperaciyu-8"]'
    },
    content: {
      title: 'Расчётная дата изготовления на операцию',
      description: 'Расчётная дата изготовления на операцию для текущей записи.'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="OperationByPTTable-Filter-Vybrat-1"]'
    },
    content: {
      title: 'Выбор оборудования',
      description:
        'Оборудование для операции или её доли. Оборудование, занятое в другой операции металлообработки, недоступно.'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="OperationByPTTable-Button-Deistvie1-1"]'
    },
    content: {
      title: 'Сменить оборудование',
      description:
        'Открывает список оборудования для замены текущего назначения.'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="OperationByPTTable-Button-Vybrat-2"]'
    },
    content: {
      title: 'Назначить оборудование',
      description: 'Открывает список оборудования для операции без назначения.'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="OperationByPTTable-Filter-Vybrat-2"]'
    },
    content: {
      title: 'Выбор исполнителя',
      description:
        'Исполнитель операции или её доли. В долях одной сборочной операции сотрудник назначается один раз.'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="OperationByPTTable-Button-Deistvie3-3"]'
    },
    content: {
      title: 'Сменить исполнителя',
      description:
        'Открывает список сотрудников для замены текущего назначения.'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="OperationByPTTable-Button-Vybrat-4"]'
    },
    content: {
      title: 'Назначить исполнителя',
      description: 'Открывает список сотрудников для операции без назначения.'
    }
  }
];
