export interface IExtenstionOptions {
  decorators?: {
    fetch?: <T extends (...args: any[]) => Promise<any>>(
      calle: T
    ) => (...args: Parameters<T>) => Promise<ReturnType<T>>;
    clearPagination?: <T extends () => any>(calle: T) => () => void;
  };
}
