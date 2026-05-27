import type {
  IRoleNotificationEventState,
  IRoleNotificationEntitySettings,
  IRoleNotificationSettings,
  NotificationEvent
} from '@/types/notification';

/**
 * Проверяет, что строка является корректной датой.
 *
 * @param value Проверяемое значение.
 */
const isValidDateString = (value: unknown): value is string => {
  // Допускаем только непустые строки, которые корректно парсятся в Date.
  return typeof value === 'string' && !Number.isNaN(new Date(value).getTime());
};

/**
 * Проверяет, что значение соответствует новому формату настройки события.
 *
 * @param value Проверяемое значение.
 */
const isRoleNotificationEventState = (
  value: unknown
): value is IRoleNotificationEventState => {
  // Значение должно быть plain-object, иначе это не настройка события.
  if (typeof value !== 'object' || value === null || Array.isArray(value)) {
    return false;
  }

  // Проверяем обязательный булевый флаг и строковые даты.
  return (
    typeof value.status === 'boolean' &&
    typeof value.createdAt === 'string' &&
    typeof value.updatedAt === 'string'
  );
};

/**
 * Создаёт объект настройки события в актуальном формате.
 *
 * @param status Разрешено ли событие.
 * @param createdAt Дата выдачи разрешения.
 * @param updatedAt Дата последнего обновления настройки.
 */
export const createRoleNotificationEventState = (
  status: boolean,
  createdAt: string,
  updatedAt: string
): IRoleNotificationEventState => {
  // Возвращаем единый сериализуемый объект для хранения в settings.
  return {
    status,
    createdAt,
    updatedAt
  };
};

/**
 * Возвращает следующее состояние настройки события после переключения тумблера.
 *
 * @param previousState Предыдущее состояние события.
 * @param nextStatus Новое значение переключателя.
 * @param timestampIsoString Текущее время в ISO-формате.
 */
export const resolveNextRoleNotificationEventState = (
  previousState: IRoleNotificationEventState | null,
  nextStatus: boolean,
  timestampIsoString: string
): IRoleNotificationEventState => {
  // Если доступ включают повторно, начинаем отсчёт показа уведомлений заново.
  const nextCreatedAt = nextStatus
    ? previousState?.status && isValidDateString(previousState.createdAt)
      ? previousState.createdAt
      : timestampIsoString
    : previousState?.createdAt ?? '';

  // Дату обновления всегда фиксируем текущим моментом.
  return createRoleNotificationEventState(
    nextStatus,
    nextCreatedAt,
    timestampIsoString
  );
};

/**
 * Нормализует произвольный payload настроек роли к новому формату события.
 *
 * @param settings Исходный payload с сервера.
 * @param fallbackCreatedAt Дата по умолчанию для legacy-настроек.
 * @param fallbackUpdatedAt Дата обновления по умолчанию для legacy-настроек.
 */
export const normalizeRoleNotificationSettings = (
  settings: unknown,
  fallbackCreatedAt: string = '',
  fallbackUpdatedAt: string = ''
): IRoleNotificationSettings => {
  // Если payload отсутствует или повреждён, возвращаем пустую матрицу.
  if (
    typeof settings !== 'object' ||
    settings === null ||
    Array.isArray(settings)
  ) {
    return {};
  }

  return Object.entries(settings).reduce<IRoleNotificationSettings>(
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
        Record<string, IRoleNotificationEntitySettings>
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
        ).reduce<IRoleNotificationEntitySettings>(
          (eventAccumulator, [eventKey, eventValue]) => {
            // Legacy-boolean конвертируем в новый объект с fallback-датами.
            if (typeof eventValue === 'boolean') {
              eventAccumulator[eventKey] = createRoleNotificationEventState(
                eventValue,
                fallbackCreatedAt,
                fallbackUpdatedAt
              );
              return eventAccumulator;
            }

            // Уже актуальный объект приводим к безопасному виду.
            if (isRoleNotificationEventState(eventValue)) {
              eventAccumulator[eventKey] = createRoleNotificationEventState(
                eventValue.status,
                isValidDateString(eventValue.createdAt)
                  ? eventValue.createdAt
                  : fallbackCreatedAt,
                isValidDateString(eventValue.updatedAt)
                  ? eventValue.updatedAt
                  : fallbackUpdatedAt
              );
              return eventAccumulator;
            }

            // Повреждённые значения принудительно выключаем.
            eventAccumulator[eventKey] = createRoleNotificationEventState(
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
 *
 * @param settings Матрица настроек уведомлений.
 * @param domain Домен уведомления.
 * @param entity Сущность уведомления.
 * @param event Событие уведомления.
 */
export const getRoleNotificationEventState = (
  settings: IRoleNotificationSettings,
  domain: string,
  entity: string,
  event: NotificationEvent | string
): IRoleNotificationEventState | null => {
  // Достаём настройку из вложенной матрицы по ключам домена, сущности и события.
  const eventState = settings[domain]?.[entity]?.[event];

  // Если настройка отсутствует, возвращаем null.
  if (!eventState) {
    return null;
  }

  // Гарантируем возврат только актуального формата.
  return isRoleNotificationEventState(eventState) ? eventState : null;
};

/**
 * Проверяет, включено ли событие в настройках роли.
 *
 * @param settings Матрица настроек уведомлений.
 * @param domain Домен уведомления.
 * @param entity Сущность уведомления.
 * @param event Событие уведомления.
 */
export const isRoleNotificationEventEnabled = (
  settings: IRoleNotificationSettings,
  domain: string,
  entity: string,
  event: NotificationEvent | string
): boolean => {
  // Читаем текущее состояние и сводим его к булевому флагу.
  return !!getRoleNotificationEventState(settings, domain, entity, event)
    ?.status;
};
