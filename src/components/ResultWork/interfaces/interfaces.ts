export interface ITableProps {
  responsibleUserId: number | null;
  dateRange: {
    start: Date;
    end: Date;
  };
}
