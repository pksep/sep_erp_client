export const useFilterFetch = async (data, fn, params) => {
  fn.clear();

  const parametrs = {
    ...data,
    isFilteredByAttention: params.isSortedByAttention,
    isFilteredByDate: params.isSortedByDate,
    isFilteredByOwn: params.isSortedByOwn
  };

  await fn.fetch(parametrs);
};
