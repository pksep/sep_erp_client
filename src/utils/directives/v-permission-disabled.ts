import { usePermissionsStore } from '@/stores/permissions';
import {
  IPermissionDisabledDirectiveValue,
  IPermissionDisabledState
} from '@/utils/directives/interface/v-permission-disabled.interface';
import { PERMISSION_DENIED_ACTION_REASON } from '@/utils/permissions/permission-messages';
import { Directive } from 'vue';

const permissionStates = new WeakMap<HTMLElement, IPermissionDisabledState>();

let permissionTooltip: HTMLDivElement | null = null;
let permissionTooltipOwner: HTMLElement | null = null;
let tooltipSuppressionReleaseFrame: number | null = null;

/** Временно скрывает стандартные tooltip, пока показана подсказка ограничения роли. */
const suppressStandardTooltips = (owner: HTMLElement): void => {
  // Не снимаем глобальный признак между быстрыми переходами по кнопкам.
  if (tooltipSuppressionReleaseFrame !== null) {
    window.cancelAnimationFrame(tooltipSuppressionReleaseFrame);
    tooltipSuppressionReleaseFrame = null;
  }

  // CSS-признак исключает одновременную отрисовку телепортированного YTooltip.
  document.body.classList.add('permission-role-tooltip-active');

  // YTooltip слушает mouseleave своей обёртки: синтетическое событие
  // сбрасывает его внутреннее состояние, уже включённое родительским hover.
  owner
    .closest<HTMLElement>('.tooltip-yui-kit')
    ?.dispatchEvent(new MouseEvent('mouseleave'));
};

/** Возвращает стандартные tooltip после скрытия ролевой подсказки. */
const releaseStandardTooltips = (): void => {
  // Повторное скрытие не должно оставлять несколько ожидающих callback.
  if (tooltipSuppressionReleaseFrame !== null) {
    window.cancelAnimationFrame(tooltipSuppressionReleaseFrame);
  }

  // Даём Vue обработать настоящий mouseleave внешнего YTooltip до возврата CSS.
  tooltipSuppressionReleaseFrame = window.requestAnimationFrame(() => {
    // Выполненный callback больше не нужно отменять при следующем наведении.
    tooltipSuppressionReleaseFrame = null;

    // Новая ролевая подсказка могла открыться до выполнения кадра.
    if (permissionTooltipOwner) return;

    document.body.classList.remove('permission-role-tooltip-active');
  });
};

/** Скрывает подсказку, если положение элементов на странице могло измениться. */
const hideTooltipOnViewportChange = (): void => {
  hidePermissionTooltip();
};

/** Создаёт единый тултип разрешений, отображаемый поверх всех контейнеров страницы. */
const getPermissionTooltip = (): HTMLDivElement => {
  if (permissionTooltip) return permissionTooltip;

  permissionTooltip = document.createElement('div');
  permissionTooltip.className = 'permission-role-tooltip';
  permissionTooltip.setAttribute('role', 'tooltip');
  permissionTooltip.setAttribute('aria-hidden', 'true');
  document.body.append(permissionTooltip);

  return permissionTooltip;
};

/** Скрывает тултип только для элемента, который сейчас им владеет. */
const hidePermissionTooltip = (owner?: HTMLElement): void => {
  if (owner && permissionTooltipOwner !== owner) return;

  permissionTooltip?.classList.remove('permission-role-tooltip_visible');
  permissionTooltip?.setAttribute('aria-hidden', 'true');
  permissionTooltipOwner = null;
  releaseStandardTooltips();
  window.removeEventListener('scroll', hideTooltipOnViewportChange, true);
  window.removeEventListener('resize', hideTooltipOnViewportChange);
};

/** Показывает тултип рядом с заблокированным элементом. */
const showPermissionTooltip = (owner: HTMLElement, message: string): void => {
  const tooltip = getPermissionTooltip();
  // Ролевая причина имеет приоритет над бизнес-подсказкой той же кнопки.
  suppressStandardTooltips(owner);
  // Нативный dialog отображается в top layer браузера, поэтому подсказка
  // должна находиться внутри него, иначе она останется под модальным окном.
  const tooltipHost = owner.closest('dialog') || document.body;

  // Единый tooltip переиспользуется между обычной страницей и модалками.
  if (tooltip.parentElement !== tooltipHost) tooltipHost.append(tooltip);

  const ownerRect = owner.getBoundingClientRect();

  permissionTooltipOwner = owner;
  tooltip.textContent = message;
  tooltip.style.visibility = 'hidden';
  // Сначала помещаем tooltip в начало его фактической системы координат.
  // Внутри нативного dialog fixed-элемент может позиционироваться относительно
  // самого dialog, а не viewport, поэтому координаты нельзя применять напрямую.
  tooltip.style.left = '0px';
  tooltip.style.top = '0px';
  tooltip.setAttribute('aria-hidden', 'false');
  tooltip.classList.add('permission-role-tooltip_visible');

  const tooltipRect = tooltip.getBoundingClientRect();
  const positioningOriginLeft = tooltipRect.left;
  const positioningOriginTop = tooltipRect.top;
  const viewportPadding = 8;
  const tooltipGap = 10;
  const ownerCenter = ownerRect.left + ownerRect.width / 2;
  const left = Math.min(
    window.innerWidth - tooltipRect.width - viewportPadding,
    Math.max(viewportPadding, ownerCenter - tooltipRect.width / 2)
  );
  const spaceAbove = ownerRect.top - tooltipGap - viewportPadding;
  const spaceBelow =
    window.innerHeight - ownerRect.bottom - tooltipGap - viewportPadding;
  const placeAbove =
    spaceAbove >= tooltipRect.height || spaceAbove >= spaceBelow;
  const desiredTop = placeAbove
    ? ownerRect.top - tooltipRect.height - tooltipGap
    : ownerRect.bottom + tooltipGap;
  const top = Math.min(
    window.innerHeight - tooltipRect.height - viewportPadding,
    Math.max(viewportPadding, desiredTop)
  );
  const arrowLeft = Math.min(
    tooltipRect.width - 12,
    Math.max(12, ownerCenter - left)
  );

  // Переводим рассчитанную viewport-позицию в систему координат контейнера.
  // Для body начало равно нулю, для правой модалки вычитается её смещение.
  tooltip.style.left = `${left - positioningOriginLeft}px`;
  tooltip.style.top = `${top - positioningOriginTop}px`;
  tooltip.style.setProperty(
    '--permission-tooltip-arrow-left',
    `${arrowLeft}px`
  );
  tooltip.dataset.placement = placeAbove ? 'top' : 'bottom';
  tooltip.style.visibility = 'visible';
  window.addEventListener('scroll', hideTooltipOnViewportChange, true);
  window.addEventListener('resize', hideTooltipOnViewportChange);
};

/** Проверяет наличие нативного свойства disabled у элемента. */
const supportsDisabled = (
  element: HTMLElement
): element is HTMLElement & { disabled: boolean } => {
  // Кнопки и элементы форм предоставляют disabled как boolean-свойство.
  return 'disabled' in element;
};

/** Восстанавливает атрибут либо удаляет его, если исходного значения не было. */
const restoreAttribute = (
  element: HTMLElement,
  attribute: string,
  value: string | null
): void => {
  // Сохранённое значение возвращается без изменения.
  if (value !== null) element.setAttribute(attribute, value);
  // Отсутствовавший ранее атрибут полностью удаляется.
  else element.removeAttribute(attribute);
};

/** Читает бизнес-состояние disabled из текущего VNode, не смешивая его с запретом роли. */
const getBusinessDisabled = (
  element: HTMLElement,
  vnode: { props?: Record<string, unknown> | null },
  fallback?: boolean
): boolean => {
  const disabledProp = vnode.props?.disabled;

  if (disabledProp !== undefined) {
    return disabledProp === true || disabledProp === '';
  }

  if (fallback !== undefined) return fallback;

  return supportsDisabled(element)
    ? element.disabled
    : element.hasAttribute('disabled');
};

/** Синхронизирует функциональное и визуальное disabled-состояние разрешённого элемента. */
const applyBusinessDisabledState = (
  element: HTMLElement,
  state: IPermissionDisabledState
): void => {
  if (state.usesYuiDisabledClass) {
    element.classList.toggle('disabled-yui-kit', state.businessDisabled);
  }

  if (supportsDisabled(element)) {
    element.disabled = state.businessDisabled;
  }
};

/** Применяет актуальное disabled-состояние к одному DOM-элементу. */
const applyPermissionState = (element: HTMLElement): void => {
  // Состояние создаётся в mounted и обязательно существует до unmounted.
  const state = permissionStates.get(element);
  // Удалённый или ещё не смонтированный элемент не требует обработки.
  if (!state) return;

  // Pinia уже активирована до монтирования глобальной директивы.
  const permissionsStore = usePermissionsStore();
  // Решение принимается единым клиентским store разрешений.
  // Отсутствие требования означает, что функциональность ещё не подключена
  // к новой системе и по правилу совместимости остаётся доступной.
  const allowed = state.value
    ? permissionsStore.canRequirement(state.value)
    : true;

  // После возврата права бизнес-disabled может продолжать меняться, например,
  // при выборе другой строки таблицы. Визуальный класс должен следовать за ним.
  if (allowed && !state.denied) {
    applyBusinessDisabledState(element, state);
    return;
  }

  if (!allowed) {
    // Исходные атрибуты сохраняются только при первом переходе в denied.
    if (!state.denied) {
      state.previousTitle = element.getAttribute('title');
      state.previousAriaDisabled = element.getAttribute('aria-disabled');
      state.previousAriaDescription = element.getAttribute('aria-description');
      state.previousTabIndex = element.getAttribute('tabindex');
    }
    state.denied = true;

    // Атрибуты делают состояние понятным браузеру и вспомогательным технологиям.
    element.setAttribute('aria-disabled', 'true');
    element.setAttribute('data-permission-disabled', 'true');
    // Доступное описание сообщает причину блокировки без второго нативного tooltip.
    element.setAttribute(
      'aria-description',
      state.value?.reason || PERMISSION_DENIED_ACTION_REASON
    );
    element.removeAttribute('title');
    element.classList.add('permission-disabled');
    // YButton использует этот штатный класс для цветов disabled-состояния.
    if (state.usesYuiDisabledClass) {
      element.classList.add('disabled-yui-kit');
    }

    // Нативный disabled не используется для запрета роли: браузер перестаёт
    // отправлять такой кнопке hover/focus-события, необходимые для подсказки.
    // Взаимодействия блокируются capture-обработчиками, а состояние передаётся
    // через aria-disabled и штатный визуальный класс компонента.
    if (supportsDisabled(element)) element.disabled = false;
    // Остальные интерактивные элементы исключаются из клавиатурной навигации.
    else element.setAttribute('tabindex', '-1');
    return;
  }

  // При возврате доступа восстанавливается прежнее бизнес-состояние контрола.
  state.denied = false;
  state.hideTooltip();
  restoreAttribute(element, 'title', state.previousTitle);
  restoreAttribute(element, 'aria-disabled', state.previousAriaDisabled);
  restoreAttribute(element, 'aria-description', state.previousAriaDescription);
  restoreAttribute(element, 'tabindex', state.previousTabIndex);
  element.removeAttribute('data-permission-disabled');
  element.classList.remove('permission-disabled');

  // Функциональное и визуальное состояние возвращаются к текущему значению,
  // а не к значению на момент первоначального запрета роли.
  applyBusinessDisabledState(element, state);
};

/** Глобальная директива блокирует элемент до выполнения его click-обработчика. */
const vPermissionDisabled: Directive<
  HTMLElement,
  IPermissionDisabledDirectiveValue | undefined
> = {
  /** Подписывает элемент на изменения эффективных разрешений пользователя. */
  mounted(element, binding, vnode) {
    // Обработчик фазы capture останавливает запрос до component listener.
    const blockInteraction = (event: Event): void => {
      // Актуальное denied-состояние хранится отдельно от DOM-атрибутов.
      const state = permissionStates.get(element);
      // Разрешённый элемент продолжает обычную обработку события.
      if (!state?.denied) return;
      // Запрещённое действие не выполняется мышью или клавиатурой.
      event.preventDefault();
      event.stopPropagation();
      event.stopImmediatePropagation();
    };

    const showTooltip = (): void => {
      const state = permissionStates.get(element);
      if (!state?.denied) return;

      showPermissionTooltip(
        element,
        state.value?.reason || PERMISSION_DENIED_ACTION_REASON
      );
    };
    const hideTooltip = (): void => hidePermissionTooltip(element);

    /** Не позволяет Vue вернуть нативный disabled поверх ролевого запрета. */
    const nativeDisabledObserver = new MutationObserver(() => {
      // Актуальное состояние читается из WeakMap, чтобы учитывать смену роли.
      const state = permissionStates.get(element);
      // Разрешённые и неформовые элементы сохраняют штатное DOM-состояние.
      if (!state?.denied || !supportsDisabled(element)) return;
      // Нативный disabled отключает hover/focus и тем самым скрывает tooltip.
      if (element.disabled) element.disabled = false;
    });

    // Начальное состояние содержит исходные значения, которые будут уточнены при deny.
    const state: IPermissionDisabledState = {
      value: binding.value,
      denied: false,
      businessDisabled: getBusinessDisabled(element, vnode),
      usesYuiDisabledClass: element.classList.contains('button-yui-kit'),
      previousTitle: null,
      previousAriaDisabled: null,
      previousAriaDescription: null,
      previousTabIndex: null,
      nativeDisabledObserver,
      unsubscribe: null,
      blockInteraction,
      showTooltip,
      hideTooltip
    };
    // WeakMap не удерживает удалённые DOM-элементы в памяти.
    permissionStates.set(element, state);

    // YButton может повторно добавить disabled после lifecycle-хука директивы.
    nativeDisabledObserver.observe(element, {
      attributes: true,
      attributeFilter: ['disabled']
    });

    // Capture-обработчики гарантируют отсутствие API-запроса от клика.
    element.addEventListener('click', blockInteraction, true);
    element.addEventListener('dblclick', blockInteraction, true);
    element.addEventListener('pointerdown', blockInteraction, true);
    element.addEventListener('keydown', blockInteraction, true);
    element.addEventListener('dragover', blockInteraction, true);
    element.addEventListener('drop', blockInteraction, true);
    element.addEventListener('mouseenter', showTooltip);
    element.addEventListener('mouseleave', hideTooltip);
    element.addEventListener('focusin', showTooltip);
    element.addEventListener('focusout', hideTooltip);

    // Store subscription обновляет DOM после загрузки или смены роли пользователя.
    state.unsubscribe = usePermissionsStore().$subscribe(() => {
      applyPermissionState(element);
    });
    // Первое решение применяется сразу после монтирования.
    applyPermissionState(element);
  },

  /** Обновляет требование, если компонент переиспользовал тот же DOM-элемент. */
  updated(element, binding, vnode) {
    // Состояние должно существовать после mounted.
    const state = permissionStates.get(element);
    // Защитная проверка исключает ошибку при нестандартном lifecycle.
    if (!state) return;
    // Vue-компонент может независимо изменить свой disabled, пока право запрещено.
    state.businessDisabled = getBusinessDisabled(
      element,
      vnode,
      state.denied ? state.businessDisabled : undefined
    );
    // Новое требование используется при следующей проверке store.
    state.value = binding.value;
    // Решение пересчитывается без ожидания изменения store.
    applyPermissionState(element);
  },

  /** Снимает подписку и DOM-обработчики при удалении элемента. */
  unmounted(element) {
    // Состояние содержит все ресурсы, созданные директивой.
    const state = permissionStates.get(element);
    // Неинициализированный элемент не требует очистки.
    if (!state) return;
    // Подписка Pinia снимается во избежание вызовов для удалённого DOM.
    state.unsubscribe?.();
    // DOM-наблюдатель больше не должен удерживать удалённый элемент.
    state.nativeDisabledObserver.disconnect();
    // Capture-обработчики удаляются теми же ссылками.
    element.removeEventListener('click', state.blockInteraction, true);
    element.removeEventListener('dblclick', state.blockInteraction, true);
    element.removeEventListener('pointerdown', state.blockInteraction, true);
    element.removeEventListener('keydown', state.blockInteraction, true);
    element.removeEventListener('dragover', state.blockInteraction, true);
    element.removeEventListener('drop', state.blockInteraction, true);
    element.removeEventListener('mouseenter', state.showTooltip);
    element.removeEventListener('mouseleave', state.hideTooltip);
    element.removeEventListener('focusin', state.showTooltip);
    element.removeEventListener('focusout', state.hideTooltip);
    state.hideTooltip();
    // Ссылка на состояние удаляется явно.
    permissionStates.delete(element);
  }
};

export default vPermissionDisabled;
