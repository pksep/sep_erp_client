/**
 * Класс темы, который добавляется на корневой html-элемент.
 */
export type TThemeClass = 'theme-dark' | 'theme-light';

/**
 * Значение цветовой схемы, которое сохраняется в localStorage.
 */
export type TThemeStorageValue = TThemeClass;

/**
 * Набор поддерживаемых классов цветовых схем.
 */
export interface IThemeClasses {
  dark: TThemeClass;
  light: TThemeClass;
}
