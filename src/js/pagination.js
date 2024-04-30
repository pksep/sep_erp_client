const scrollUp = (savedScrollTop, scrollElement, el) => {
  const scrollBlock = el.querySelector(scrollElement);
  scrollBlock.scrollTop = savedScrollTop;
};

const handleScroll = (
  event,
  fetchFunction,
  filesCount,
  allFilesLength,
  changeIsScrol,
  isScrolling,
  scrollElement,
  el
) => {
  if (isScrolling) return;
  changeIsScrol(true);

  const scrollBlock = event.target;
  const scrollBottom =
    scrollBlock.scrollHeight - scrollBlock.clientHeight - scrollBlock.scrollTop;
  const currentScrollTop = scrollBlock.scrollTop;

  const shoouldFetchFiles =
    scrollBottom < scrollBlock.clientHeight * 0.1 &&
    filesCount > allFilesLength;
  shoouldFetchFiles
    ? fetchFunction().then(() => {
        scrollUp(currentScrollTop, scrollElement, el);
        changeIsScrol(false);
      })
    : changeIsScrol(false);
};

export { handleScroll };
