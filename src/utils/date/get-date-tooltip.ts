const getDateTooltip = <T extends (...args: any[]) => string | boolean>(
  items: [calle: T, tooltip: string][]
): string => {
  console.log(items);

  // const tooltip = '';
  // for (const [func, tooltip] of items) {
  //   const res = func();
  // }
  return '';
};

export default getDateTooltip;
