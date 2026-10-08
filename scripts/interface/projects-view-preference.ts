import type { ComputedRef } from 'vue';
import type { ISwitchEmitItem } from '../../src/extensions/interface/interface';

/** Профиль, используемый штатным ключом настройки представления проектов. */
export interface IProjectsViewPreferenceAccount {
  getAuth: { id: number } | null;
}

/** Реальное состояние выбора представления с очисткой реактивных подписок теста. */
export interface IProjectsViewPreferencePage {
  activeView: ComputedRef<string>;
  handleViewChange: (event: ISwitchEmitItem<string>) => void;
  dispose: () => void;
}
