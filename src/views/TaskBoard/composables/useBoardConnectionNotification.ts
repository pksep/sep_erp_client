import { onScopeDispose, watch, type Ref } from 'vue';
import { useNotificationsStore } from '@/stores/notifications';
import type { TBoardConnectionState } from '../interface/board-pagination';

const NOTIFICATION_ID = 'board-connection';

/** Показывает неблокирующий статус, пока доска восстанавливает потерянную связь. */
export function useBoardConnectionNotification(
  connectionState: Readonly<Ref<TBoardConnectionState>>
): void {
  const notificationsStore = useNotificationsStore();

  /** Убирает статус при восстановлении, намеренном отключении или выходе с доски. */
  const clearNotification = (): void => {
    notificationsStore.removeUserActionNotified(NOTIFICATION_ID);
  };

  watch(
    connectionState,
    state => {
      // Первое подключение не означает разрыв; состояние уже различается в useBoardSocket.
      if (state !== 'reconnecting') {
        clearNotification();
        return;
      }

      // Постоянный id сохраняет один экземпляр во время всех повторных попыток.
      notificationsStore.addUserActionNotified({
        id: NOTIFICATION_ID,
        title: 'Связь с доской прервана.',
        message: 'Восстанавливаем соединение',
        type: 'i',
        persistent: true,
        loading: true
      });
    },
    { immediate: true, flush: 'sync' }
  );

  onScopeDispose(clearNotification);
}
