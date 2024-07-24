const scrollUp = (savedScrollTop: number, scrollElement, el) => {
  const scrollBlock = el.querySelector(scrollElement);
  scrollBlock.scrollTop = savedScrollTop - savedScrollTop * 0.2;
};

const handleScroll = async (
  event,
  fetchFunction,
  filesCount: number,
  allFilesLength: number,
  changeIsScrol,
  isScrolling: boolean,
  scrollElement: string,
  el
) => {
  if (isScrolling) return;
  changeIsScrol(true);
  const scrollBlock = event.target;

  const scrollBottom =
    scrollBlock.scrollHeight - scrollBlock.clientHeight - scrollBlock.scrollTop;
  const currentScrollTop = scrollBlock.scrollTop;
  const shoouldFetchFiles =
    scrollBottom < scrollBlock.clientHeight * 0.2 &&
    filesCount > allFilesLength;
  if (shoouldFetchFiles) {
    await fetchFunction();
    scrollUp(currentScrollTop, scrollElement, el);
    changeIsScrol(false);
  } else {
    changeIsScrol(false);
  }
};

export { handleScroll };
