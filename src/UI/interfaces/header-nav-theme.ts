/**
 * Класс темы, который добавляется на корневой html-элемент.
 */
export type THeaderNavThemeClass = 'theme-dark' | 'theme-light';

/**
 * Значение цветовой схемы, которое сохраняется в localStorage.
 */
export type THeaderNavThemeStorageValue = THeaderNavThemeClass;

/**
 * Набор классов цветовых схем для HeaderNav.
 */
export interface IHeaderNavThemeClasses {
  dark: THeaderNavThemeClass;
  light: THeaderNavThemeClass;
}
