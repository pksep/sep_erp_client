export class ShipmentCheckPaginationDto {
  page: number;
  searchString?: string;
  dateRange: {
    start: any;
    end: any;
  } | null;
}
