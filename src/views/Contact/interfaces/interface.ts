export interface ITableContactProps {
  searchString?: string;
  params: {
    isSortedByAttention?: boolean;
    isSortedByDate?: boolean;
    isSortedByOwn?: boolean;
  };
}
