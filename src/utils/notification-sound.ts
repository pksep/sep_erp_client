import notificationAlertSound from '@/assets/sounds/notification-alert.mp3';

const PLAYED_NOTIFICATION_SOUND_STORAGE_KEY = 'erp-played-notification-sound';
const PLAYED_NOTIFICATION_SOUND_TTL_MS = 5000;
const NOTIFICATION_SOUND_UNLOCK_EVENTS = [
  'pointerdown',
  'keydown',
  'touchstart'
];

let notificationAudio: HTMLAudioElement | null = null;
let isNotificationSoundUnlocked = false;
let removeNotificationSoundUnlockListeners: (() => void) | null = null;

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
 * Выполняет техническую разблокировку общего audio-элемента после первого действия пользователя.
 */
const unlockNotificationSound = async (): Promise<boolean> => {
  const audio = getNotificationAudio();

  if (!audio) {
    return false;
  }

  if (isNotificationSoundUnlocked) {
    return true;
  }

  const previousMutedState = audio.muted;

  try {
    // Временно приглушаем звук, чтобы браузер разрешил первый play без слышимого сигнала.
    audio.muted = true;
    // На всякий случай начинаем с начала файла.
    audio.currentTime = 0;
    await audio.play();
    // Сразу останавливаем "прогрев", чтобы пользователь ничего не услышал.
    audio.pause();
    // Возвращаем позицию в начало для следующего реального уведомления.
    audio.currentTime = 0;
    // Возвращаем исходное состояние mute после успешной разблокировки.
    audio.muted = previousMutedState;
    isNotificationSoundUnlocked = true;

    return true;
  } catch (error) {
    // Даже при ошибке возвращаем исходное состояние audio.
    audio.muted = previousMutedState;
    console.error('Не удалось разблокировать звук уведомлений:', error);

    return false;
  }
};

/**
 * Подписывает приложение на первый пользовательский жест для разблокировки звука уведомлений.
 */
export const setupNotificationSoundUnlock = (): (() => void) => {
  if (typeof window === 'undefined') {
    return () => undefined;
  }

  if (isNotificationSoundUnlocked) {
    return () => undefined;
  }

  if (removeNotificationSoundUnlockListeners) {
    return removeNotificationSoundUnlockListeners;
  }

  /**
   * Пытается разблокировать audio и снимает слушатели после успеха.
   */
  const handleUserGesture = (): void => {
    void unlockNotificationSound().then(isUnlocked => {
      if (!isUnlocked || !removeNotificationSoundUnlockListeners) {
        return;
      }

      // После успешной разблокировки слушатели больше не нужны.
      removeNotificationSoundUnlockListeners();
      removeNotificationSoundUnlockListeners = null;
    });
  };

  NOTIFICATION_SOUND_UNLOCK_EVENTS.forEach(eventName => {
    // Поддерживаем мышь, клавиатуру и touch-сценарии одинаково.
    window.addEventListener(eventName, handleUserGesture);
  });

  removeNotificationSoundUnlockListeners = (): void => {
    // Снимаем все подписки, которые ставили для первого пользовательского жеста.
    NOTIFICATION_SOUND_UNLOCK_EVENTS.forEach(eventName => {
      window.removeEventListener(eventName, handleUserGesture);
    });
  };

  return removeNotificationSoundUnlockListeners;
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
