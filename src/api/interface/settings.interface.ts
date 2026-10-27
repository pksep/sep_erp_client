import type { ModelInaction } from '@pksep/zod-shared';
import type { IAttrFile } from '@/stores/interfaces/settings';

/** Контракт существующих маршрутов резервных копий и времени бездействия. */
export interface ISettingsApi {
  /** Возвращает список доступных резервных копий. */
  fetchDB(): Promise<IAttrFile[]>;

  /** Создаёт резервную копию и возвращает результат серверного задания. */
  fetchAddDB(): Promise<boolean>;

  /** Удаляет копию и возвращает прежнее текстовое тело ответа. */
  fetchDropDB(nameDump: string): Promise<string>;

  /** Восстанавливает копию с выбранным режимом обновления. */
  fetchLoadDb(nameDump: string, isUpdateDb: boolean): Promise<boolean>;

  /** Возвращает сохранённое время бездействия. */
  fetchInactionHors(): Promise<ModelInaction | null>;

  /** Сохраняет новое время бездействия. */
  fetchChangeInaction(hours: number): Promise<ModelInaction>;

  /** Возвращает ответ с файлом для чтения через blob(). */
  fetchDownloadDb(nameDb: string): Promise<Response>;
}
