import { IHandleScroll } from './types/types';

/**
 * Поднимает текущее положение экрана пользователя на тот,
 * что был до загрузки дополнительных элементов
 * @param savedScrollTop
 * @param scrollElement
 * @param el
 */
const scrollUp = (savedScrollTop: number, scrollElement: string, el: any) => {
  const scrollBlock = el.querySelector(scrollElement);
  scrollBlock.scrollTop = savedScrollTop;
};

/**
 * Реализация функции бесконечной пагинации
 */
const handleScroll = async (data: IHandleScroll) => {
  if (data.state.isScrolling) return;
  const scrollBlock: any = data.event.target;
  const scrollBottom =
    scrollBlock.scrollHeight - scrollBlock.clientHeight - scrollBlock.scrollTop;
  const currentScrollTop = scrollBlock.scrollTop;
  const shouldFetchFiles =
    scrollBottom < scrollBlock.clientHeight * 0.15 &&
    data.filesCount > data.allFilesLength;

  if (shouldFetchFiles) {
    data.state.isScrolling = true;
    await data.fetchFunction();
    scrollUp(currentScrollTop, data.scrollElement, data.el);
    setTimeout(() => {
      data.state.isScrolling = false;
    }, 300);
  }
};

export { handleScroll };
