import notificationAlertSound from '@/assets/sounds/notification-alert.mp3';

const PLAYED_NOTIFICATION_SOUND_STORAGE_KEY =
  'erp-played-notification-sound';
const PLAYED_NOTIFICATION_SOUND_TTL_MS = 5000;

let notificationAudio: HTMLAudioElement | null = null;

/**
 * Возвращает общий audio-элемент для звука уведомлений.
 */
const getNotificationAudio = (): HTMLAudioElement | null => {
  if (typeof window === 'undefined') {
    return null;
  }

  if (!notificationAudio) {
    notificationAudio = new Audio(notificationAlertSound);
    notificationAudio.preload = 'auto';
  }

  return notificationAudio;
};

/**
 * Проверяет, проигрывался ли уже звук для этого уведомления недавно.
 */
const hasRecentlyPlayedNotificationSound = (
  notificationUuid: string
): boolean => {
  if (typeof window === 'undefined') {
    return false;
  }

  const rawValue = window.localStorage.getItem(
    PLAYED_NOTIFICATION_SOUND_STORAGE_KEY
  );

  if (!rawValue) {
    return false;
  }

  try {
    const payload = JSON.parse(rawValue) as {
      uuid?: string;
      playedAt?: number;
    };

    if (payload.uuid !== notificationUuid || !payload.playedAt) {
      return false;
    }

    return Date.now() - payload.playedAt < PLAYED_NOTIFICATION_SOUND_TTL_MS;
  } catch (error) {
    console.error('Ошибка чтения состояния звука уведомлений:', error);
    window.localStorage.removeItem(PLAYED_NOTIFICATION_SOUND_STORAGE_KEY);

    return false;
  }
};

/**
 * Сохраняет метку о проигрывании звука для конкретного уведомления.
 */
const persistPlayedNotificationSound = (notificationUuid: string): void => {
  if (typeof window === 'undefined') {
    return;
  }

  window.localStorage.setItem(
    PLAYED_NOTIFICATION_SOUND_STORAGE_KEY,
    JSON.stringify({
      uuid: notificationUuid,
      playedAt: Date.now()
    })
  );
};

/**
 * Проигрывает mp3-сигнал нового уведомления.
 */
export const playNotificationSound = async (
  notificationUuid: string
): Promise<void> => {
  if (!notificationUuid) {
    return;
  }

  // Не даем нескольким вкладкам одновременно воспроизводить один и тот же сигнал.
  if (hasRecentlyPlayedNotificationSound(notificationUuid)) {
    return;
  }

  const audio = getNotificationAudio();

  if (!audio) {
    return;
  }

  try {
    // При повторном сигнале начинаем воспроизведение с начала файла.
    audio.currentTime = 0;
    await audio.play();
    persistPlayedNotificationSound(notificationUuid);
  } catch (error) {
    console.error('Не удалось воспроизвести звук уведомления:', error);
  }
};
