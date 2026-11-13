import { TourStep } from '@/stores/onboarding';

/**
 * @title База файлов
 * @type Страница
 */
export const fileBaseTour: TourStep[] = [
  {
    attachTo: { element: '[data-tour-id="BaseFile-Main"]' },
    content: {
      title: 'База файлов',
      description:
        'В общем списке показаны файлы без папки. Файлы, добавленные в папки, доступны внутри соответствующих папок. Вы можете управлять файлами, присваивать их сущностям и архивировать.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="BaseFile-AddFile"]' },
    content: {
      title: 'Добавить файл или папку',
      description:
        'В таблице «+» открывает выбор файлов. В сетке выберите «Загрузить файл» или «Создать папку»; для новой папки укажите наименование. Загрузка открывает окно «Добавление документа». Файлы сохраняются в папку, выбранную при открытии окна; из общего списка — без папки.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="BaseFile-Search"]' },
    content: {
      title: 'Поиск',
      description:
        'Введите наименование файла в верхней панели и нажмите Enter. Поиск учитывает выбранные категорию и тип файла.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="BaseFile-ViewSwitch"]' },
    content: {
      title: 'Вид отображения',
      description:
        'Переключайте таблицу и плитку файлов. Выбранный вид сохраняется в ссылке и восстанавливается при её открытии. Плитка занимает всю ширину страницы и скрывает панель принадлежности; поиск и фильтры сохраняются.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="BaseFile-Switch"]' },
    content: {
      title: 'Категории',
      description:
        'Переключайтесь между категориями: Все файлы, Архив, Файлы без связей и Файлы без типа.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="BaseFile-Dropdown"]' },
    content: {
      title: 'Тип файла',
      description:
        'Фильтрация по типу документа: Медиа, Конструкторская документация, Чертежи и т.д.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="BaseFile-Folders"]' },
    content: {
      title: 'Корневые папки',
      description:
        'В сетке сверху показаны доступные корневые папки и число файлов в каждой. Нажмите на папку для просмотра содержимого. Перетащите карточку файла на свою активную папку, чтобы перенести его; после сохранения карточка исчезнет из общего списка, а счётчик папки обновится. Меню позволяет скопировать ссылку ERP; создатель также может изменить название и доступ или перенести папку в архив. Если пользователи не выбраны, папку видит только создатель.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="BaseFile-Grid"]' },
    content: {
      title: 'Плитка файлов',
      description:
        'Выбирайте файлы чекбоксами, открывайте карточку нажатием на превью и используйте меню для редактирования, присвоения, копирования ссылки и архива. Для переноса в папку захватите карточку за превью или название. Полное обрезанное название видно в подсказке.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="BaseFile-Table-Number"]' },
    content: {
      title: '№',
      description: 'Порядковый номер файла в текущем списке.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="BaseFile-Table-Type"]' },
    content: {
      title: 'Тип',
      description: 'Тип документа (Медиа, КД, ЧЖ и т.д.).'
    }
  },
  {
    attachTo: { element: '[data-tour-id="BaseFile-Table-Name"]' },
    content: {
      title: 'Наименование',
      description: 'Имя файла или документа.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="BaseFile-Table-Date"]' },
    content: {
      title: 'Дата',
      description: 'Дата и время загрузки файла в систему.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="BaseFile-Table-Description"]' },
    content: {
      title: 'Описание',
      description: 'Дополнительное описание содержимого файла.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="BaseFile-FileLoader"]' },
    content: {
      title: 'Загрузка файлов',
      description:
        'Перетащите файлы сюда или нажмите, чтобы загрузить новые документы в базу.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="BaseFile-Buttons-Edit"]' },
    content: {
      title: 'Редактировать',
      description: 'Изменение названия, типа и описания выбранного файла.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="BaseFile-Buttons-Assign"]' },
    content: {
      title: 'Присвоить',
      description:
        'Привязка выбранного файла к конкретной детали, изделию или другому объекту системы.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="BaseFile-Buttons-Ban"]' },
    content: {
      title: 'Архив',
      description: 'Перемещение файла в архив (удаление из активного списка).'
    }
  },
  {
    attachTo: { element: '[data-tour-id="BaseFile-Buttons-ChangeBan"]' },
    content: {
      title: 'Архив',
      description:
        'Перемещение файла из архива (Файл станет доступным для использования).'
    }
  },
  {
    attachTo: { element: '[data-tour-id="BaseFile-NodeTable"]' },
    content: {
      title: 'Детали файла',
      description:
        'Подробная информация о выбранном файле, включая превью и связанные объекты.'
    }
  }
];
