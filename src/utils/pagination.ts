import { IHandleScroll } from './interfaces/interfaces';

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
  if (data.isScrolling) return;
  data.changeIsScrol(true);
  const scrollBlock = event.target as HTMLElement;

  const scrollBottom =
    scrollBlock.scrollHeight - scrollBlock.clientHeight - scrollBlock.scrollTop;
  const currentScrollTop = scrollBlock.scrollTop;
  const shoouldFetchFiles =
    scrollBottom < scrollBlock.clientHeight * 0.15 &&
    data.filesCount > data.allFilesLength;
  if (shoouldFetchFiles) {
    await data.fetchFunction();
    scrollUp(currentScrollTop, data.scrollElement, data.el);
    data.changeIsScrol(false);
  } else {
    data.changeIsScrol(false);
  }
};

export { handleScroll };
