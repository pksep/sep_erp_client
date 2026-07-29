import { ref } from 'vue';

/**
 * Создаёт реактивную single-flight блокировку для асинхронной отправки.
 * @returns Состояние отправки и функция запуска без параллельных повторов.
 */
const useSubmitLock = () => {
  const isSubmitting = ref(false);

  /**
   * Выполняет действие, если предыдущая отправка уже завершилась.
   * @param action Асинхронное действие отправки.
   * @returns Результат действия или undefined для повторного вызова.
   */
  const runOnce = async <T>(
    action: () => Promise<T>
  ): Promise<T | undefined> => {
    if (isSubmitting.value) {
      return undefined;
    }

    // Устанавливаем блокировку синхронно до первого await и сетевого запроса.
    isSubmitting.value = true;

    try {
      return await action();
    } finally {
      // После успеха или ошибки пользователь может повторить отправку.
      isSubmitting.value = false;
    }
  };

  return { isSubmitting, runOnce };
};

export default useSubmitLock;
