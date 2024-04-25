import { ref, onMounted } from 'vue';

/**
 * Функция расширения модальных окон.
 * @returns
 */
export function useModal() {
  const destroyModalLeft = ref('left-block-modal');
  const destroyModalRight = ref('content-modal-right-menu');
  const hiddens = ref('display: none;');

  const destroyModalF = (emits, methodsName = '', ...params) => {
    destroyModalLeft.value = 'left-block-modal-hidden';
    destroyModalRight.value = 'content-modal-right-menu-hidden';
    hiddens.value = 'display: none;';

    try {
      if (methodsName) {
        emits(methodsName, ...params);
      }
    } catch (err) {
      console.error(err, 'useModal');
    }
  };

  onMounted(() => {
    destroyModalLeft.value = 'left-block-modal';
    destroyModalRight.value = 'content-modal-right-menu';
    hiddens.value = 'opacity: 1;';
  });

  return { destroyModalLeft, destroyModalRight, hiddens, destroyModalF };
}
