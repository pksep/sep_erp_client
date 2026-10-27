import useSettingsApi from '@/api/settings';
import type { IAttrFile } from '@/stores/interfaces/settings';
import loadFile from '@/utils/file/load-file';
import type { ModelInaction } from '@pksep/zod-shared';
import { defineStore } from 'pinia';

const settingsApi = useSettingsApi();

export const useSettingsStore = defineStore('settings', {
  state: () => ({
    _db: [] as IAttrFile[]
  }),
  getters: {
    getDB: state => state._db
  },
  actions: {
    /** Загружает список резервных копий в таблицу настроек. */
    async fetchDB(): Promise<IAttrFile[]> {
      // Успешный ответ заменяет текущий список файлов.
      const res = await settingsApi.fetchDB();
      this.setDB(res);

      return res;
    },

    /** Запускает создание новой резервной копии. */
    async fetchAddDB(): Promise<boolean> {
      // Возвращаем серверный признак завершения без преобразования.
      return settingsApi.fetchAddDB();
    },

    /** Удаляет копию и сохраняет прежнее условие обновления таблицы. */
    async fetchDropDB(name_dump: string): Promise<string> {
      // Пустое тело ответа сервера остаётся ложным для прежней проверки.
      const res = await settingsApi.fetchDropDB(name_dump);
      if (res) this.filterDB(name_dump);

      return res;
    },

    /** Передаёт выбранную копию на восстановление базы данных. */
    async fetchLoadDb(
      name_dump: string,
      isUpdateDb = true
    ): Promise<boolean | undefined> {
      // Сохраняем прежнее значение false только при отрицательном ответе.
      const res = await settingsApi.fetchLoadDb(name_dump, isUpdateDb);
      if (!res) return false;

      return undefined;
    },

    /** Загружает сохранённое время бездействия пользователя. */
    async fetchInactionHors(): Promise<ModelInaction | null> {
      // Возвращаем модель напрямую вызывающему composable.
      const res = await settingsApi.fetchInactionHors();

      return res;
    },

    /** Сохраняет время бездействия и возвращает признак успеха. */
    async fetchChangeInaction(hors: number): Promise<boolean> {
      // Прежний интерфейс store считает успешную модель истинным результатом.
      const res = await settingsApi.fetchChangeInaction(hors);

      return Boolean(res);
    },

    /** Скачивает выбранную резервную копию через браузер. */
    async fetchDownloadDb(nameDb: string): Promise<boolean> {
      // Новый API отдаёт Response, чтобы сохранить вызов blob().
      const res = await settingsApi.fetchDownloadDb(nameDb);
      if (!res) return false;

      const blob = await res.blob();
      loadFile(blob, nameDb);

      return true;
    },

    /** Заменяет список резервных копий. */
    setDB(result: IAttrFile[]): void {
      // Pinia обновляет всех потребителей списка через общее состояние.
      this._db = result;
    },

    /** Удаляет копию из локального списка по её имени. */
    filterDB(name_dump: string): void {
      // Остальные резервные копии остаются в прежнем порядке.
      this._db = this._db.filter(db => db.name != name_dump);
    }
  }
});
