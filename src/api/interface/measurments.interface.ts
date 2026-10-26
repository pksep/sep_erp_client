import type {
  CreateEdizmDtoZodType,
  ModelEdizm,
  ModelTypeEdizm,
  UpdateEdizmDtoZodType
} from '@pksep/zod-shared';

/** Контракт существующих запросов единиц измерения. */
export interface IMeasurementsApi {
  /** Возвращает единицы измерения. */
  getAllMesaruments(): Promise<ModelEdizm[]>;

  /** Возвращает типы единиц измерения вместе с единицами. */
  getAllTypeMesaruments(): Promise<ModelTypeEdizm[]>;

  /** Создаёт единицу измерения. */
  createEdizm(data: CreateEdizmDtoZodType): Promise<ModelEdizm>;

  /** Вызывает прежний маршрут удаления и возвращает HTTP-ответ. */
  removeEdizm(id: number): Promise<Response>;

  /** Обновляет название и сокращение единицы измерения. */
  updateEdizm(data: UpdateEdizmDtoZodType): Promise<ModelEdizm>;
}
