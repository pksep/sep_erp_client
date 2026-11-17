import type {
  CreateMarkDto,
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

/** DTO создания допускает исходную дату формы до JSON-сериализации. */
export type TCreateMarkRequest = Omit<CreateMarkDto, 'date_build'> & {
  date_build: string | Date;
};

/** Методы существующих маршрутов отметок. */
export interface IMarksApi {
  fetchCreateMarks(
    data: TCreateMarkRequest
  ): Promise<QueueResponseType<ModelMarks>>;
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
