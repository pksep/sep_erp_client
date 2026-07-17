import * as yuiExports from '@pksep/yui';
import type { App, Component, Plugin } from 'vue';

/**
 * Проверяет, что экспорт библиотеки похож на скомпилированный Vue-компонент.
 *
 * @param value Экспорт пакета `@pksep/yui`.
 * @returns `true`, если экспорт можно безопасно зарегистрировать как компонент.
 */
const isVueComponent = (value: unknown): value is Component => {
  // Компоненты из текущей сборки YUI экспортируются как объекты.
  if (!value || typeof value !== 'object') {
    return false;
  }

  const component = value as Record<string, unknown>;

  // Не регистрируем enum, composable и plugin-объекты из общего namespace пакета.
  return (
    typeof component.setup === 'function' ||
    typeof component.render === 'function' ||
    typeof component.__file === 'string' ||
    typeof component.__name === 'string'
  );
};

/**
 * Безопасно регистрирует компоненты YUI с историческим префиксом `Y`.
 *
 * Стандартный installer YUI вызывает `app.use()` для каждого экспорта пакета,
 * включая enum и обычные компоненты, из-за чего Vue выводит предупреждения.
 */
const yuiPlugin: Plugin = {
  install(app: App): void {
    // Перебираем именованные экспорты, чтобы сохранить глобальную регистрацию YUI.
    Object.entries(yuiExports).forEach(([exportName, value]) => {
      if (exportName === 'default' || !isVueComponent(value)) {
        return;
      }

      // Сохраняем существующие имена компонентов: YButton, YInput и другие.
      app.component(`Y${exportName}`, value);
    });
  }
};

export default yuiPlugin;
