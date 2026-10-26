import type {
  GetMarkForModalDto,
  GetMarkForOperationType,
  GetResultWorkingPaginationDto,
  IPaginationReturnData,
  ModelMarks,
  QueueResponseType,
  UpdateMarkDto
} from '@pksep/zod-shared';

/** Страница отметок с суммарным временем выполненных работ. */
export interface IMarkResultsPage extends IPaginationReturnData<ModelMarks> {
  resultTime: number;
}

/** Данные отметки с полями, которые добавляет маршрут получения по id. */
export interface IMarkByIdResponse extends GetMarkForOperationType {
  dateBuild: string;
  createdAt: string | Date;
  execution_time: number;
}

/** Методы существующих маршрутов отметок. */
export interface IMarksApi {
  fetchGetDataModelMarkObject(
    data: GetMarkForModalDto
  ): Promise<GetMarkForOperationType>;
  fetchResultWorkMarks(
    data: GetResultWorkingPaginationDto
  ): Promise<IMarkResultsPage>;
  fetchOneMark(id: number, isIncludeBan?: boolean): Promise<IMarkByIdResponse>;
  fetchUpdateMarks(data: UpdateMarkDto): Promise<QueueResponseType<ModelMarks>>;
  fetchBanMarks(id: number): Promise<ModelMarks>;
}
