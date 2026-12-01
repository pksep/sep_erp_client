import type {
  INotificationDomainSettings,
  INotificationEntitySettings,
  INotificationEventState,
  NotificationEvent
} from '@/types/notification';

/**
 * Проверяет, что строка является корректной датой.
 */
const isValidDateString = (value: unknown): value is string => {
  return typeof value === 'string' && !Number.isNaN(new Date(value).getTime());
};

/**
 * Проверяет, что значение соответствует новому формату настройки события.
 */
const isUserNotificationEventState = (
  value: unknown
): value is INotificationEventState => {
  if (typeof value !== 'object' || value === null || Array.isArray(value)) {
    return false;
  }

  return (
    typeof value.status === 'boolean' &&
    typeof value.createdAt === 'string' &&
    typeof value.updatedAt === 'string'
  );
};

/**
 * Создаёт объект настройки события в актуальном формате.
 */
export const createUserNotificationEventState = (
  status: boolean,
  createdAt: string,
  updatedAt: string
): INotificationEventState => {
  // Возвращаем единый сериализуемый объект для хранения в settings.
  return {
    status,
    createdAt,
    updatedAt
  };
};

/**
 * Возвращает следующее состояние настройки события после переключения тумблера.
 */
export const resolveNextUserNotificationEventState = (
  previousState: INotificationEventState | null,
  nextStatus: boolean,
  timestampIsoString: string
): INotificationEventState => {
  // Если доступ включают повторно, начинаем отсчёт показа уведомлений заново.
  const nextCreatedAt = nextStatus
    ? previousState?.status && isValidDateString(previousState.createdAt)
      ? previousState.createdAt
      : timestampIsoString
    : previousState?.createdAt ?? '';

  // Дату обновления всегда фиксируем текущим моментом.
  return createUserNotificationEventState(
    nextStatus,
    nextCreatedAt,
    timestampIsoString
  );
};

/**
 * Нормализует произвольный payload настроек роли к новому формату события.
 */
export const normalizeUserNotificationSettings = (
  settings: unknown,
  fallbackCreatedAt: string = '',
  fallbackUpdatedAt: string = ''
): INotificationDomainSettings => {
  // Если payload отсутствует или повреждён, возвращаем пустую матрицу.
  if (
    typeof settings !== 'object' ||
    settings === null ||
    Array.isArray(settings)
  ) {
    return {};
  }

  return Object.entries(settings).reduce<INotificationDomainSettings>(
    (domainAccumulator, [domainKey, domainValue]) => {
      // Для некорректного домена создаём пустой объект, чтобы не ломать реактивность.
      if (
        typeof domainValue !== 'object' ||
        domainValue === null ||
        Array.isArray(domainValue)
      ) {
        domainAccumulator[domainKey] = {};
        return domainAccumulator;
      }

      domainAccumulator[domainKey] = Object.entries(domainValue).reduce<
        Record<string, INotificationEntitySettings>
      >((entityAccumulator, [entityKey, entityValue]) => {
        // Для некорректной сущности оставляем пустой объект событий.
        if (
          typeof entityValue !== 'object' ||
          entityValue === null ||
          Array.isArray(entityValue)
        ) {
          entityAccumulator[entityKey] = {};
          return entityAccumulator;
        }

        entityAccumulator[entityKey] = Object.entries(
          entityValue
        ).reduce<INotificationEntitySettings>(
          (eventAccumulator, [eventKey, eventValue]) => {
            // Legacy-boolean конвертируем в новый объект с fallback-датами.
            if (typeof eventValue === 'boolean') {
              eventAccumulator[eventKey] = createUserNotificationEventState(
                eventValue,
                fallbackCreatedAt,
                fallbackUpdatedAt
              );
              return eventAccumulator;
            }

            // Ранние записи содержат только status. При сохранении соседней подписки сохраняем их выбор.
            if (
              eventValue &&
              typeof eventValue === 'object' &&
              'status' in eventValue &&
              typeof eventValue.status === 'boolean'
            ) {
              eventAccumulator[eventKey] = createUserNotificationEventState(
                eventValue.status,
                'createdAt' in eventValue &&
                  isValidDateString(eventValue.createdAt)
                  ? eventValue.createdAt
                  : fallbackCreatedAt,
                'updatedAt' in eventValue &&
                  isValidDateString(eventValue.updatedAt)
                  ? eventValue.updatedAt
                  : fallbackUpdatedAt
              );
              return eventAccumulator;
            }

            // Повреждённые значения принудительно выключаем.
            eventAccumulator[eventKey] = createUserNotificationEventState(
              false,
              fallbackCreatedAt,
              fallbackUpdatedAt
            );
            return eventAccumulator;
          },
          {}
        );

        return entityAccumulator;
      }, {});

      return domainAccumulator;
    },
    {}
  );
};

/**
 * Возвращает состояние конкретного события из матрицы настроек.
 */
export const getUserNotificationEventState = (
  settings: INotificationDomainSettings,
  domain: string,
  entity: string,
  event: NotificationEvent | string
): INotificationEventState | null => {
  // Достаём настройку из вложенной матрицы по ключам домена, сущности и события.
  const eventState = settings[domain]?.[entity]?.[event];

  // Если настройка отсутствует, возвращаем null.
  if (!eventState) {
    return null;
  }

  // Гарантируем возврат только актуального формата.
  return isUserNotificationEventState(eventState) ? eventState : null;
};

/**
 * Проверяет, включено ли событие в настройках роли.
 */
export const isUserNotificationEventEnabled = (
  settings: INotificationDomainSettings,
  domain: string,
  entity: string,
  event: NotificationEvent | string
): boolean => {
  // Читаем текущее состояние и сводим его к булевому флагу.
  return !!getUserNotificationEventState(settings, domain, entity, event)
    ?.status;
};
