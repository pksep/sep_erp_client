import type { EffectScope, Ref } from 'vue';
import type { useNotificationsStore } from '../../src/stores/notifications';

export interface IRecalculationTestPage {
  scope: EffectScope;
  enabled: Ref<boolean>;
  notifications: ReturnType<typeof useNotificationsStore>;
}
