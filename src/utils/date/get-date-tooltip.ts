const getDateTooltip = (
  items: [calle: string | boolean, tooltip: string][]
): string => {
  console.log(items);

  let result = '';
  let idx = 0;
  for (const [calle, tooltip] of items) {
    if (calle === true || calle !== '') {
      if (idx === 0) {
        result = tooltip;
      } else {
        result += `. ${tooltip}`;
      }
    }

    idx++;
  }
  return result;
};

export default getDateTooltip;
